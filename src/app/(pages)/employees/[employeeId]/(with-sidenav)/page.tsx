// import Image from 'next/image';

import Typography from '~/components/atoms/typography';
import { getEmployeeById } from '~/mocks/employees.api';

const EmployeeDetailsPage = async ({ params }: PageProps<'/employees/[employeeId]'>) => {
    const { employeeId } = await params;
    const employee = await getEmployeeById(employeeId);

    return (
        <div className="flex flex-col items-center justify-between p-24">
            <Typography variant="h2">Employee Details Page</Typography>
            <pre>{JSON.stringify(employee, null, 2)}</pre>
        </div>
    );
};

export default EmployeeDetailsPage;
