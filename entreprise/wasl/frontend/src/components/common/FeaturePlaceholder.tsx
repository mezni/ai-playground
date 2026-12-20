import Card from './Card'

interface FeaturePlaceholderProps {
  title: string
}

export default function FeaturePlaceholder({
  title,
}: FeaturePlaceholderProps) {
  return (
    <div className="py-6">
      <Card>
        <div className="py-10 text-center">
          <h2 className="text-lg font-semibold text-[#323338]">
            {title}
          </h2>
          <p className="mt-2 text-sm text-[#676879]">
            This workspace is planned for a future implementation step.
          </p>
        </div>
      </Card>
    </div>
  )
}
