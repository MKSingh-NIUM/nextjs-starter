import { Fragment } from 'react';

import Header from '~/components/organisms/header';
import Navigation from '~/components/organisms/navigation';

const PagesLayout = async ({ children, params }: LayoutProps<'/employees/[employeeId]'>) => {
    const { employeeId } = await params;
    return (
        <Fragment>
            <Header />
            <div className="flex w-full">
                <Navigation orgId={employeeId}>{children}</Navigation>
            </div>
        </Fragment>
    );
};

export default PagesLayout;
