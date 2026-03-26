import { toast as sonnerToast } from "sonner";

import { Spinner } from "../spinner";

interface ToastOptions {
  title: string;
  description?: string;
  duration?: number;
}

interface ToastContentProps {
  title: string;
  description?: string;
  duration: number;
}

const ToastContent = ({ title, description, duration }: ToastContentProps) => (
  <div className="bg-base-white w-89 overflow-hidden rounded-tl-2xl shadow-lg dark:bg-[#1c1b1b]">
    <div className="flex items-start gap-3 px-5 py-4">
      <Spinner />
      <div className="min-w-0">
        <p className="font-red-hat-display text-base-black text-sm font-semibold dark:text-[#e7dfe1]">
          {title}
        </p>
        {description && (
          <p className="font-inter mt-0.5 text-sm text-gray-500">
            {description}
          </p>
        )}
      </div>
    </div>
    <div className="h-0.75 w-full bg-gray-300/30 dark:bg-gray-600/30">
      <div
        className="bg-brand-orange h-full origin-left"
        style={{
          animation: `toast-progress ${duration}ms linear forwards`,
        }}
      />
    </div>
  </div>
);

export const toast = {
  show: ({ title, description, duration = 4000 }: ToastOptions) => {
    sonnerToast.custom(
      () => (
        <ToastContent
          title={title}
          description={description}
          duration={duration}
        />
      ),
      { duration, unstyled: true }
    );
  },
};
