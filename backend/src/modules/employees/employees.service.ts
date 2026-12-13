import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { OnboardingService } from '../onboarding/onboarding.service.js';
import { UpdateEmployeeDto } from './dto/update-employee.dto.js';

const SAFE_USER_SELECT = {
  id: true,
  email: true,
  firstName: true,
  lastName: true,
  role: true,
  avatarUrl: true,
  createdAt: true,
} as const;

export interface HireProvisionInput {
  userId: string;
  department: string;
  designation: string;
  dateOfJoining?: Date;
  employmentStatus?: string;
}

@Injectable()
export class EmployeesService {
  constructor(
    private prisma: PrismaService,
    private onboardingService: OnboardingService,
  ) {}

  private async generateUniqueEmployeeCode(): Promise<string> {
    for (let attempt = 0; attempt < 10; attempt++) {
      const code = `EMP-${Math.floor(1000 + Math.random() * 9000)}`;
      const existing = await this.prisma.employee.findUnique({ where: { employeeCode: code } });
      if (!existing) return code;
    }
    return `EMP-${Date.now().toString().slice(-6)}`;
  }

  /**
   * Automatically create/update Employee record, default onboarding tasks,
   * and annual leave balance when a candidate is hired.
   */
  async provisionFromHire(input: HireProvisionInput) {
    const existing = await this.prisma.employee.findUnique({
      where: { userId: input.userId },
    });

    const joiningDate = input.dateOfJoining || new Date();
    const employee = existing
      ? await this.prisma.employee.update({
          where: { userId: input.userId },
          data: {
            department: input.department,
            designation: input.designation,
            dateOfJoining: joiningDate,
            employmentStatus: existing.employmentStatus || input.employmentStatus || 'PROBATION',
          },
        })
      : await this.prisma.employee.create({
          data: {
            userId: input.userId,
            employeeCode: await this.generateUniqueEmployeeCode(),
            department: input.department,
            designation: input.designation,
            dateOfJoining: joiningDate,
            employmentStatus: input.employmentStatus || 'PROBATION',
          },
        });

    const taskCount = await this.prisma.onboardingTask.count({
      where: { employeeId: employee.id },
    });
    if (taskCount === 0) {
      await this.onboardingService.initializeDefaultTasks(employee.id);
    }

    const existingBalance = await this.prisma.leaveBalance.findUnique({
      where: { employeeId: employee.id },
    });
    if (!existingBalance) {
      await this.prisma.leaveBalance.create({
        data: {
          employeeId: employee.id,
          year: new Date().getFullYear(),
        },
      });
    }

    return employee;
  }

  /**
   * Ensure a hired user (with stage HIRED in DB) has an Employee record provisioned.
   */
  async ensureProvisionedForUser(userId: string) {
    const existing = await this.prisma.employee.findUnique({
      where: { userId },
      select: {
        id: true,
        employeeCode: true,
        department: true,
        designation: true,
        dateOfJoining: true,
        employmentStatus: true,
      },
    });
    if (existing) return existing;

    const hiredApplication = await this.prisma.application.findFirst({
      where: {
        stage: 'HIRED',
        candidate: { userId },
      },
      include: {
        job: { select: { department: true, title: true } },
        offer: { select: { joiningDate: true } },
      },
      orderBy: { updatedAt: 'desc' },
    });

    if (!hiredApplication) return null;

    const provisioned = await this.provisionFromHire({
      userId,
      department: hiredApplication.job.department,
      designation: hiredApplication.job.title,
      dateOfJoining: hiredApplication.offer?.joiningDate || hiredApplication.updatedAt,
      employmentStatus: 'PROBATION',
    });

    return {
      id: provisioned.id,
      employeeCode: provisioned.employeeCode,
      department: provisioned.department,
      designation: provisioned.designation,
      dateOfJoining: provisioned.dateOfJoining,
      employmentStatus: provisioned.employmentStatus,
    };
  }

  async findAll(department?: string, status?: string) {
    const where: any = {};
    if (department) where.department = department;
    if (status) where.employmentStatus = status;

    return this.prisma.employee.findMany({
      where,
      include: {
        user: { select: { id: true, firstName: true, lastName: true, email: true, avatarUrl: true } },
        manager: {
          include: {
            user: { select: { firstName: true, lastName: true } },
          },
        },
      },
      orderBy: { dateOfJoining: 'desc' },
    });
  }

  async findOne(id: string) {
    const employee = await this.prisma.employee.findUnique({
      where: { id },
      include: {
        user: { select: SAFE_USER_SELECT },
        manager: {
          include: { user: { select: { firstName: true, lastName: true, email: true } } },
        },
        subordinates: {
          include: { user: { select: { firstName: true, lastName: true, email: true } } },
        },
        onboardingTasks: { orderBy: { createdAt: 'asc' } },
        leaveBalance: true,
        attendanceRecords: { take: 10, orderBy: { date: 'desc' } },
      },
    });

    if (!employee) {
      throw new NotFoundException(`Employee with ID ${id} not found`);
    }

    return employee;
  }

  async findByUserId(userId: string) {
    const ensured = await this.ensureProvisionedForUser(userId);
    if (!ensured) {
      throw new NotFoundException('Employee record not found for this user');
    }

    // Backfill default onboarding tasks and leave balance if missing on an existing employee
    await this.provisionFromHire({
      userId,
      department: ensured.department,
      designation: ensured.designation,
      dateOfJoining: ensured.dateOfJoining,
      employmentStatus: ensured.employmentStatus,
    });

    const [employee, hiredApplication] = await Promise.all([
      this.prisma.employee.findUnique({
        where: { userId },
        include: {
          user: {
            select: {
              ...SAFE_USER_SELECT,
              candidateProfile: true,
            },
          },
          manager: {
            include: { user: { select: { firstName: true, lastName: true, email: true } } },
          },
          onboardingTasks: { orderBy: { createdAt: 'asc' } },
          leaveBalance: true,
          attendanceRecords: { take: 10, orderBy: { date: 'desc' } },
        },
      }),
      this.prisma.application.findFirst({
        where: {
          stage: 'HIRED',
          candidate: { userId },
        },
        include: {
          job: {
            select: {
              id: true,
              title: true,
              department: true,
              location: true,
              employmentType: true,
            },
          },
          offer: {
            select: {
              id: true,
              baseSalary: true,
              bonus: true,
              equity: true,
              joiningDate: true,
              status: true,
            },
          },
        },
        orderBy: { updatedAt: 'desc' },
      }),
    ]);

    return {
      ...employee,
      hiredApplication: hiredApplication || null,
    };
  }

  async update(id: string, dto: UpdateEmployeeDto) {
    await this.findOne(id);

    const data: any = { ...dto };
    if (dto.dateOfJoining) {
      data.dateOfJoining = new Date(dto.dateOfJoining);
    }

    return this.prisma.employee.update({
      where: { id },
      data,
      include: {
        user: { select: { firstName: true, lastName: true, email: true } },
      },
    });
  }
}
