export const Description = ({ description }: { description: string[] }) => (
  <div className="my-8 sm:my-12">
    <h3 className="w-full mx-auto text-xl lg:text-2xl mb-4 font-bold">
      About This Product
    </h3>
    <div className="flex flex-col justify-between">
      {description && (
        <div className="gap-2 flex flex-col mb-8">
          {description?.map((desc, index) => (
            <p className="break-words leading-relaxed" key={index}>
              {desc}
            </p>
          ))}
        </div>
      )}
    </div>
  </div>
)
