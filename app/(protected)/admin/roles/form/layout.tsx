export default function RoleFormLayout({
  children,
  permission,
}: {
  children: React.ReactNode;
  permission: React.ReactNode;
}) {
  return (
    <>
      {children}
      {permission}
    </>
  );
}
