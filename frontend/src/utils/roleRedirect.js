export const getRoleRoute = (role) => {
  const routes = {
    student:     '/student',
    porter:      '/porter',
    head_porter: '/head-porter',
    staff:       '/staff',
    hod:         '/hod',
    super_admin: '/admin',
  };
  return routes[role] || '/login';
};
