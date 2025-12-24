/**
 *  Set Home URL based on User Roles
 */
const getHomeRoute = role => {
  if (role === 'ADMIN') {
    return '/apps/user/list'
  } else if (role === 'VALIDATEUR') {
    return '/apps/formulaire/list'
  } else if (role === 'DEMANDEUR') {
    return '/apps/demandes/list'
  }
}

export default getHomeRoute
