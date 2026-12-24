import DashboardLayout from "./DashboardLayout";

const AdminLayout = () => {

    const navigation = [
        {
            label: "Dashboard",
            path: "/admin/dashboard"
        },
        {
            label: "Books",
            path: "/admin/books"
        },
        {
            label: "Authors",
            path: "/admin/authors"
        },
        {
            label: "Categories",
            path: "/admin/categories"
        },
        {
            label: "Members",
            path: "/admin/members"
        },
        {
            label: "Librarians",
            path: "/admin/librarians"
        }
    ];

    return (
        <DashboardLayout
            title="Admin Panel"
            navigation={navigation}
        />
    );
};

export default AdminLayout;
