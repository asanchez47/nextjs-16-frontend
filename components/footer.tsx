export async function Footer() {
    "use cache";
    return (
        <footer className="border-t border-gray-200 py-4 text-center text-sm text-gray-500">
            <p>{new Date().getFullYear()} RootStack estudios. All rights reserved.</p>
        </footer>
    )
}