const Footer = () => {
  return (
    <footer className="bg-emerald-900 text-white p-8 text-center mt-auto border-t-4 border-emerald-600">
      <div className="container mx-auto">
        <p className="text-sm font-light opacity-90">
          © {new Date().getFullYear()} West Bengal State Warehousing Corporation. All rights
          reserved.
        </p>
        <div className="mt-2 text-xs text-emerald-300">Government of West Bengal Enterprise</div>
      </div>
    </footer>
  );
};

export default Footer;
