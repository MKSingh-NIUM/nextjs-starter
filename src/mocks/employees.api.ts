import 'server-only';

import { type Employee, employees as initialEmployees } from '~/data/employees';

// Spring Boot style API Response
interface ApiResponse<T> {
    timestamp: string;
    status: number;
    message: string;
    data?: T;
    error?: string;
}

interface PageableResponse<T> {
    content: T[];
    totalElements: number;
    totalPages: number;
    size: number;
    number: number;
    first: boolean;
    last: boolean;
}

// In-memory store (simulating database)
let employeesStore: Employee[] = [...initialEmployees];

// Simulate network delay
const delay = (ms: number = 300) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * GET /api/employees
 * Fetch all employees with pagination
 */
export async function getAllEmployees(
    page: number = 0,
    size: number = 10,
    department?: string
): Promise<ApiResponse<PageableResponse<Employee>>> {
    await delay();

    try {
        let filtered = [...employeesStore];

        if (department) {
            filtered = filtered.filter(emp => emp.department === department);
        }

        const totalElements = filtered.length;
        const totalPages = Math.ceil(totalElements / size);
        const start = page * size;
        const end = start + size;
        const content = filtered.slice(start, end);

        return {
            timestamp: new Date().toISOString(),
            status: 200,
            message: 'Employees fetched successfully',
            data: {
                content,
                totalElements,
                totalPages,
                size,
                number: page,
                first: page === 0,
                last: page >= totalPages - 1,
            },
        };
    } catch (error) {
        return {
            timestamp: new Date().toISOString(),
            status: 500,
            message: 'Internal server error',
            error: error instanceof Error ? error.message : 'Unknown error',
        };
    }
}

/**
 * GET /api/employees/{id}
 * Fetch single employee by ID
 */
export async function getEmployeeById(id: string): Promise<ApiResponse<Employee>> {
    await delay();

    const employee = employeesStore.find(emp => emp.id === id);

    if (!employee) {
        throw new Error(
            JSON.stringify({
                timestamp: new Date().toISOString(),
                status: 404,
                message: `Employee not found with id: ${id}`,
                error: 'NOT_FOUND',
            })
        );
    }

    return {
        timestamp: new Date().toISOString(),
        status: 200,
        message: 'Employee fetched successfully',
        data: employee,
    };
}

/**
 * POST /api/employees
 * Create new employee
 */
export async function createEmployee(employeeData: Omit<Employee, 'id'>): Promise<ApiResponse<Employee>> {
    await delay();

    try {
        // Validation
        if (!employeeData.name || !employeeData.email) {
            return {
                timestamp: new Date().toISOString(),
                status: 400,
                message: 'Validation failed',
                error: 'Name and email are required fields',
            };
        }

        // Check duplicate email
        const existingEmployee = employeesStore.find(emp => emp.email === employeeData.email);
        if (existingEmployee) {
            return {
                timestamp: new Date().toISOString(),
                status: 409,
                message: 'Employee already exists',
                error: `Employee with email ${employeeData.email} already exists`,
            };
        }

        // Generate ID
        const newId = `emp${String(employeesStore.length + 1).padStart(3, '0')}`;

        const newEmployee: Employee = {
            id: newId,
            ...employeeData,
        };

        employeesStore.push(newEmployee);

        return {
            timestamp: new Date().toISOString(),
            status: 201,
            message: 'Employee created successfully',
            data: newEmployee,
        };
    } catch (error) {
        return {
            timestamp: new Date().toISOString(),
            status: 500,
            message: 'Internal server error',
            error: error instanceof Error ? error.message : 'Unknown error',
        };
    }
}

/**
 * PUT /api/employees/{id}
 * Update existing employee
 */
export async function updateEmployee(id: string, employeeData: Partial<Employee>): Promise<ApiResponse<Employee>> {
    await delay();

    try {
        const index = employeesStore.findIndex(emp => emp.id === id);

        if (index === -1) {
            return {
                timestamp: new Date().toISOString(),
                status: 404,
                message: `Employee not found with id: ${id}`,
                error: 'NOT_FOUND',
            };
        }

        // Check email uniqueness if email is being updated
        if (employeeData.email && employeeData.email !== employeesStore[index].email) {
            const existingEmployee = employeesStore.find(emp => emp.email === employeeData.email);
            if (existingEmployee) {
                return {
                    timestamp: new Date().toISOString(),
                    status: 409,
                    message: 'Email already in use',
                    error: `Employee with email ${employeeData.email} already exists`,
                };
            }
        }

        const updatedEmployee: Employee = {
            ...employeesStore[index],
            ...employeeData,
            id, // Ensure ID doesn't change
        };

        employeesStore[index] = updatedEmployee;

        return {
            timestamp: new Date().toISOString(),
            status: 200,
            message: 'Employee updated successfully',
            data: updatedEmployee,
        };
    } catch (error) {
        return {
            timestamp: new Date().toISOString(),
            status: 500,
            message: 'Internal server error',
            error: error instanceof Error ? error.message : 'Unknown error',
        };
    }
}

/**
 * DELETE /api/employees/{id}
 * Delete employee
 */
export async function deleteEmployee(id: string): Promise<ApiResponse<{ id: string }>> {
    await delay();

    try {
        const index = employeesStore.findIndex(emp => emp.id === id);

        if (index === -1) {
            return {
                timestamp: new Date().toISOString(),
                status: 404,
                message: `Employee not found with id: ${id}`,
                error: 'NOT_FOUND',
            };
        }

        employeesStore.splice(index, 1);

        return {
            timestamp: new Date().toISOString(),
            status: 200,
            message: 'Employee deleted successfully',
            data: { id },
        };
    } catch (error) {
        return {
            timestamp: new Date().toISOString(),
            status: 500,
            message: 'Internal server error',
            error: error instanceof Error ? error.message : 'Unknown error',
        };
    }
}

/**
 * GET /api/employees/departments
 * Get unique departments list
 */
export async function getDepartments(): Promise<ApiResponse<string[]>> {
    await delay();

    try {
        const departments = [...new Set(employeesStore.map(emp => emp.department))];

        return {
            timestamp: new Date().toISOString(),
            status: 200,
            message: 'Departments fetched successfully',
            data: departments,
        };
    } catch (error) {
        return {
            timestamp: new Date().toISOString(),
            status: 500,
            message: 'Internal server error',
            error: error instanceof Error ? error.message : 'Unknown error',
        };
    }
}

/**
 * Utility: Reset store to initial data
 */
export async function resetEmployeesStore(): Promise<ApiResponse<null>> {
    await delay();
    employeesStore = [...initialEmployees];
    return {
        timestamp: new Date().toISOString(),
        status: 200,
        message: 'Employee store reset successfully',
    };
}
