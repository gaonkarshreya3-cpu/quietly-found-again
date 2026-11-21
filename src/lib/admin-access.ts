export function isAdministrator(roleCheck: unknown): roleCheck is true {
  return roleCheck === true;
}