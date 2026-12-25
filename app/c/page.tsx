import CategoryLearningPage from '@/components/content/CategoryLearningPage'

export default function Page() {
  return <CategoryLearningPage title={'C Programming'} description={'Practical C programming for firmware, peripherals, and hardware-facing software.'} courseCategoryPattern={/(^c$|c language)/i} tutorialCategories={['C', 'Embedded C']} />
}
