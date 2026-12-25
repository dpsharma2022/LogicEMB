import CategoryLearningPage from '@/components/content/CategoryLearningPage'

export default function Page() {
  return <CategoryLearningPage title={'PCB Design'} description={'PCB design learning content published through the LogicEMB content system.'} courseCategoryPattern={/(pcb|printed circuit)/i} tutorialCategories={['PCB Design']} />
}
