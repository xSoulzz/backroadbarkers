export const groom = {
  name: 'Full groom', price: 'From $75', id: 'full-groom',
  description: 'A bath and brush, followed by a haircut tailored to your dog’s coat and your preferred style.',
  included: ['Haircut', 'De-shedding', 'Fluffy dry', 'Nail trim', 'Paw pad hair removal', 'Ear cleaning'],
}

export const bath = {
  name: 'Bath & refresh', price: 'From $35', id: 'bath',
  description: 'A gentle shampoo, rinse, dry and brush between haircuts.',
}

export const nails = {
  name: 'Nail trim', price: '$20', id: 'nail-trim',
  description: 'A visit just for nails. If your dog is sensitive about their paws, let Bree know ahead of time.',
}

export const dental = {
  name: 'Teeth cleaning', price: '$240', upkeep: '$150', id: 'teeth-cleaning',
}

export const glands = {name: 'Anal gland expression', price: '$5', id: 'glands'}
export const trims: {name: string; price: string; id: string; description?: string}[] = [
  nails,
  {name: 'Belly or face trim', price: '$5', id: 'tidy'},
  glands,
]

export const coatCare = [
  bath,
  {name: 'De-shedding', price: 'From $45', id: 'deshed', description: 'A stand-alone brush-out to remove loose hair and excess undercoat. Included in every full groom.'},
  {name: 'Full package', price: 'From $125', id: 'package', description: 'A custom grooming bundle. Ask Bree about your dog’s coat and which extras to include.'},
]
