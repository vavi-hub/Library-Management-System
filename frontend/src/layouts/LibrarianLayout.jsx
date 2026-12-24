import DashboardLayout from "./DashboardLayout";

const LibrarianLayout = () => {

    const navigation = [
        {
            label: "Dashboard",
            path: "/librarian/dashboard"
        },
        {
            label: "Books",
            path: "/librarian/books"
        },
        {
            label: "Issue Books",
            path: "/librarian/issue-books"
        },
        { 
            label: "Borrowings",
            path: "/librarian/borrowings"
        },
        {
            label: "Return Books",
            path: "/librarian/return-books"
        },
        { 
            label: "Fines",
            path: "/librarian/fines"
        },
        {
            label: "Members",
            path: "/librarian/members"
        }
    ];

    return (
        <DashboardLayout
            title="Librarian Panel"
            navigation={navigation}
        />
    );
};

export default LibrarianLayout;

