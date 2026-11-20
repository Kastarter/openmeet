import * as React from 'react';
import { type DayButton, DayPicker } from 'react-day-picker';
import { Button } from '@/components/atoms/buttons/Button';
declare function Calendar({ className, classNames, showOutsideDays, captionLayout, buttonAppearance, formatters, components, ...props }: React.ComponentProps<typeof DayPicker> & {
    buttonAppearance?: React.ComponentProps<typeof Button>['appearance'];
}): React.JSX.Element;
declare namespace Calendar {
    var displayName: string;
}
declare function CalendarDayButton({ className, day, modifiers, ...props }: React.ComponentProps<typeof DayButton>): React.JSX.Element;
declare namespace CalendarDayButton {
    var displayName: string;
}
export { Calendar, CalendarDayButton };
