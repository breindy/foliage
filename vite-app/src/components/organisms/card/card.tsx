import { forwardRef, ComponentProps } from "react";

export interface CardProps extends Omit<
  ComponentProps<"div">,
  "className" | "children"
> {
  title: string;
  description: string;
}

const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ title, description, ...rest }, ref) => {
    return (
      <div
        ref={ref}
        className="bg-white/10 bg-opacity-5 rounded-md shadow p-4 relative overflow-hidden h-full"
        {...rest}
      >
        <div className="flex flex-col h-full">
          <h3 className="text-2xl font-bold text-blue-500">{title}</h3>
          <p className="mt-2 font-medium text-gray-600 flex-1">{description}</p>
        </div>
      </div>
    );
  },
);

export default Card;
