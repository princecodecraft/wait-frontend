const Footer = () => {
  return (
    <footer className="mt-auto border-t-4 border-app-primary bg-[var(--color-app-secondary)] p-8 text-center text-white">
      <div className="container mx-auto">
        <p className="text-sm font-light opacity-90">
          © {new Date().getFullYear()} West Bengal State Warehousing Corporation. All rights
          reserved.
        </p>
        <div className="mt-2 text-xs text-white/75">Government of West Bengal Enterprise</div>
      </div>
    </footer>
  );
};

export default Footer;
