import Typography from '~/components/atoms/typography';
import { getAllEmployees } from '~/mocks/employees.api';

const EmployeesPage = async () => {
    const employees = await getAllEmployees();
    return (
        <div>
            <Typography variant="h2">EmployeesPage</Typography>
            <pre>{JSON.stringify(employees, null, 2)}</pre>
        </div>
    );
};

export default EmployeesPage;
