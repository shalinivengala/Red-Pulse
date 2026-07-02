import { Link } from 'react-router-dom';

const Sidebar = ({ links, title }) => (
  <aside className="w-64 shrink-0 hidden lg:block">
    <div className="card sticky top-24">
      <h2 className="font-bold text-lg mb-4 text-primary-600">{title}</h2>
      <nav className="space-y-1">
        {links.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-600 transition-colors"
          >
            {link.icon && <link.icon className="w-4 h-4" />}
            {link.label}
          </Link>
        ))}
      </nav>
    </div>
  </aside>
);

export default Sidebar;
