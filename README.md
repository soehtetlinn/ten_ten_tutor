# Ten-Ten Tutor

This is a Next.js application for the Ten-Ten Tutor platform, built with Firebase Studio.

## Getting Started

The application is configured to fetch data dynamically from a Firebase Firestore database. To populate the app with content, you need to set up Firestore and add data to it.

## Firestore Data Structure Guide

You must create three collections in your Firestore database: `instructors`, `courses`, and `events`. The application's code expects the documents within these collections to have the following exact structure.

---

### 1. `instructors` collection

Each document in this collection represents one instructor.

**Collection ID:** `instructors`

#### Document Fields:

| Field Name     | Type    | Required? | Description                                                                   | Example Value                                       |
| :------------- | :------ | :-------- | :---------------------------------------------------------------------------- | :-------------------------------------------------- |
| `name`         | string  | Yes       | The full name of the instructor.                                              | `JTK`                                               |
| `avatarUrl`    | string  | Yes       | A public URL to the instructor's profile picture.                             | `https://placehold.co/100x100.png`                  |
| `bio`          | string  | Yes       | A detailed biography of the instructor.                                       | `I make learning fun and effective...`              |
| `rating`       | number  | Yes       | The instructor's average rating.                                              | `5`                                                 |
| `reviews`      | number  | Yes       | The total number of reviews the instructor has received.                      | `88`                                                |
| `subjects`     | array   | Yes       | An array of strings listing the subjects taught.                              | `["HSK Prep", "Conversational Chinese"]`            |
| `qualifications` | array   | Yes       | An array of strings listing the instructor's qualifications.                  | `["HSK Level 6", "5+ years teaching"]`              |
| `availability`   | map     | No        | A map where keys are dates (`YYYY-MM-DD`) and values are arrays of time strings. | `{ "2024-09-15": ["10:00", "14:00"] }`               |

---

### 2. `courses` collection

Each document in this collection represents one course.

**Collection ID:** `courses`

#### Document Fields:

| Field Name        | Type    | Required? | Description                                                                | Example Value                                          |
| :---------------- | :------ | :-------- | :------------------------------------------------------------------------- | :----------------------------------------------------- |
| `title`           | string  | Yes       | The title of the course.                                                   | `Advanced HSK Preparation`                             |
| `subtitle`        | string  | Yes       | A short, catchy description of the course.                                 | `A course to help you ace the HSK Level 5 exam.`       |
| `description`     | string  | Yes       | A detailed description of the course content.                              | `This course covers all aspects of the HSK...`         |
| `imageUrl`        | string  | Yes       | A public URL for the course's main image.                                  | `https://placehold.co/600x400.png`                     |
| `priceUSD`        | number  | Yes       | The price of the course in US Dollars.                                     | `150`                                                  |
| `priceMMK`        | number  | Yes       | The price of the course in Myanmar Kyat.                                   | `450000`                                               |
| `format`          | string  | Yes       | The format of the course. Must be one of the three exact values.           | `1-on-1 Course`                                        |
| `subject`         | string  | Yes       | The main subject category for the course.                                  | `Language`                                             |
| `tags`            | array   | Yes       | An array of strings for search and filtering.                              | `["HSK", "Chinese", "Advanced"]`                       |
| `sessionPlan`     | array   | Yes       | An array of maps, where each map represents a session.                     | `[ { "title": "...", "description": "..." } ]`         |
| `testimonials`    | array   | Yes       | An array of maps, where each map is a student testimonial. Can be empty.   | `[ { "quote": "...", "studentName": "..." } ]`         |
| `instructor`      | map     | Yes       | **Crucial:** A map containing a reference to the instructor.               | `{ "id": "jtk", "name": "JTK", "avatarUrl": "..." }` |

---

### 3. `events` collection

Each document in this collection represents one event.

**Collection ID:** `events`

#### Document Fields:

| Field Name     | Type    | Required? | Description                                                                   | Example Value                                       |
| :------------- | :------ | :-------- | :---------------------------------------------------------------------------- | :-------------------------------------------------- |
| `title`         | string  | Yes       | The title of the event.                                                       | `Study in the USA Seminar`                         |
| `description`   | string  | Yes       | A detailed description of the event.                                          | `Learn all about applying to US universities...`      |
| `imageUrl`      | string  | Yes       | A public URL for the event's main image.                                      | `https://placehold.co/600x400.png`                     |
| `date`          | timestamp | Yes       | The start date and time of the event.                                         | `September 21, 2024 at 2:00:00 PM UTC+6:30`           |
| `type`          | string  | Yes       | The format of the event. Must be `Virtual` or `In-Person`.                    | `Virtual`                                           |
| `cost`          | string  | Yes       | The cost of the event. Must be `Free` or `Paid`.                              | `Free`                                              |
| `price`         | number  | No        | The price in USD if the event is `Paid`.                                      | `10`                                                |
| `location`      | string  | No        | The full address for `In-Person` events.                                      | `123 Main St, Yangon, Myanmar`                      |
| `virtualLink`   | string  | No        | The meeting link for `Virtual` events.                                        | `https://meet.google.com/xyz-abc-def`               |
| `host`          | map     | Yes       | An object containing the host's name and optional ID.                         | `{ "name": "EducationUSA", "id": "org_123" }`        |
| `category`      | string  | Yes       | The event category.                                                           | `Study Abroad`                                      |
| `relatedCourses`| array   | No        | An array of course IDs for promotion.                                         | `["course_id_1", "course_id_2"]`                    |
