// The sign-in page. The root layout supplies <html>; this supplies <body>, as the 404 page does. It loads the
// platform fonts from /fonts/, which proxy.ts leaves open.
const LoginLayout = ({ children }: { children: React.ReactNode }) => <body>{children}</body>;
export default LoginLayout;
