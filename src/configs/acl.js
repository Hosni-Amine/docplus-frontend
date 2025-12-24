import { AbilityBuilder, Ability } from '@casl/ability'

export const AppAbility = Ability

/**
 * Please define your own Ability rules according to your app requirements.
 * Role-based permissions:
 * - ADMIN: Can manage everything
 * - VALIDATEUR: Can read, create, update, delete (full CRUD) + can read dashboards
 * - DEMANDEUR: Can read and create only + can read dashboards
 */
const defineRulesFor = (role, subject) => {
  const { can, rules } = new AbilityBuilder(AppAbility)
  if (role === 'ADMIN') {
    can('manage', 'all')
  } else if (role === 'VALIDATEUR') {
    can('read', 'all')
    if (subject && subject !== 'all') {
      can(['read', 'create', 'update', 'delete'], subject)
    }
  } else if (role === 'DEMANDEUR') {
    can('read', 'all')
    if (subject && subject !== 'all') {
      can(['read', 'create'], subject)
    }
  } else {
    can(['read'], subject)
  }

  return rules
}

export const buildAbilityFor = (role, subject) => {
  return new AppAbility(defineRulesFor(role, subject), {
    // https://casl.js.org/v5/en/guide/subject-type-detection
    // @ts-ignore
    detectSubjectType: object => object.type
  })
}

export const defaultACLObj = {
  action: 'read',
  subject: 'all'
}

export default defineRulesFor
