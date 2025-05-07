/**
 * Represents the schedule of a class, including the day of the week and time.
 */
export interface ClassSchedule {
  /**
   * The day of the week the class is held (e.g., Monday, Tuesday).
   */
  dayOfWeek: string;
  /**
   * The time the class starts (e.g., 09:00, 14:30).
   */
  time: string;
  /**
   * The location where class held.
   */
  location: string;
}

/**
 * Asynchronously retrieves the class schedule for a given class name.
 *
 * @param className The name of the class to retrieve the schedule for.
 * @returns A promise that resolves to an array of ClassSchedule objects.
 */
export async function getClassSchedule(className: string): Promise<ClassSchedule[]> {
  // TODO: Implement this by calling an API.

  return [
    {
      dayOfWeek: 'Monday',
      time: '09:00',
      location: 'Room 101'
    },
    {
      dayOfWeek: 'Wednesday',
      time: '14:00',
      location: 'Room 202'
    },
  ];
}
