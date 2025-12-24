const navigation = userRole => {
  const items = [
    {
      title: "Gestion d'utilisateur",
      icon: 'tabler:users',
      children: [
        {
          title: 'Liste des utilisateurs',
          path: '/apps/user-management/list'
        },
        {
          title: 'Ajouter un utilisateur',
          path: '/apps/user-management/add'
        }
      ]
    }
  ]

  // Only show Formulaire for ADMIN and VALIDATEUR
  if (userRole !== 'DEMANDEUR') {
    items.push({
      title: 'Formulaire',
      icon: 'tabler:file-text',
      action: 'read',
      subject: 'all',
      children: [
        {
          title: 'Liste',
          path: '/apps/formulaire/list',
          action: 'read',
          subject: 'all'
        },
        {
          title: 'Créer',
          path: '/apps/formulaire/create',
          action: 'read',
          subject: 'all'
        }
      ]
    })
  }

  items.push({
    title: 'Demandes',
    icon: 'tabler:clipboard',
    action: 'read',
    subject: 'request',
    children: [
      {
        title: 'Liste',
        path: '/apps/demandes/list',
        action: 'read',
        subject: 'request'
      }
    ]
  })

  return items
}

export default navigation
