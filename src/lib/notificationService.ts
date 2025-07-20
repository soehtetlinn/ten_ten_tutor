// src/lib/notificationService.ts
import { getInstructorById } from './instructorService';
import { getStudentById } from './studentService';

/**
 * Sends notifications to all students subscribed to an instructor about a new course.
 * @param instructorId The ID of the instructor who published the course.
 * @param courseTitle The title of the new course.
 * @param courseId The ID of the new course, to link to it.
 */
export async function sendNewCourseNotification(instructorId: string, courseTitle: string, courseId: string) {
  try {
    const instructor = await getInstructorById(instructorId);
    if (!instructor || !instructor.subscribers || instructor.subscribers.length === 0) {
      console.log(`No subscribers found for instructor ${instructorId}. No notifications sent.`);
      return;
    }

    const notificationTitle = `${instructor.name} just published a new course!`;
    const notificationBody = `Check out the new course: "${courseTitle}"`;
    const notificationLink = `/course-details/${courseId}`; // Link to the new course

    // Get the details (and FCM tokens) for all subscribers
    const subscriberPromises = instructor.subscribers.map(uid => getStudentById(uid));
    const subscribers = await Promise.all(subscriberPromises);

    const notificationPromises: Promise<any>[] = [];

    for (const student of subscribers) {
      // Ensure the student exists and has a valid token
      if (student && student.fcmToken) {
        const payload = {
          fcmToken: student.fcmToken,
          title: notificationTitle,
          body: notificationBody,
          link: notificationLink, // Pass the link to the API
        };

        // Call our API route to send the notification
        const promise = fetch('/api/send-notification', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
        .then(response => response.json())
        .then(result => {
          if (!result.success) {
            console.error(`Failed to send notification to ${student.name}:`, result.error);
          } else {
            console.log(`Successfully sent notification to ${student.name}`);
          }
        })
        .catch(error => {
          console.error(`Error calling notification API for ${student.name}:`, error);
        });

        notificationPromises.push(promise);
      }
    }

    // Wait for all notification API calls to complete
    await Promise.all(notificationPromises);
    console.log('Finished sending all new course notifications.');

  } catch (error) {
    console.error('An error occurred in sendNewCourseNotification:', error);
  }
}
