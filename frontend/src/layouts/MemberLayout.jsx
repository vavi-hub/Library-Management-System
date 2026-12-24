import DashboardLayout from "./DashboardLayout";

const MemberLayout = () => {

    const navigation = [
        {
            label: "Dashboard",
            path: "/member/dashboard"
        },
        {
            label: "Browse Books",
            path: "/member/books"
        },
        {
            label: "My Issued Books",
            path: "/member/issued-books"
        },
        {
            label: "Borrowing History",
            path: "/member/history"
        },
        {
            label: "My Fines",
            path: "/member/fines"
        },
        {
            label: "My Profile",
            path: "/member/profile"
        }
    ];

    return (
        <DashboardLayout
            title="Member Portal"
            navigation={navigation}
        />
    );
};

export default MemberLayout;

