const navigation = userRole => {
  const items = [
    {
      title: "Gestion d'utilisateur",
      icon: 'tabler:user',
      children: [
        {
          title: 'List',
          path: '/apps/user/list'
        }
      ]
    }
  ]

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
