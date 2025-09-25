// src/lib/course-categories.ts

export type TagCategory = {
    category: string;
    tags: string[];
};

export const courseTagsByCategory: TagCategory[] = [
    {
        category: "Test Prep",
        tags: ["SAT", "ACT", "IGCSE", "GED", "Duolingo", "IELTS", "OSSD", "A level", "TOPIK", "JLPT", "HSK", "TKT", "CELTA", "TOEIC", "TEFL", "TOEFL", "ACCA", "LCCI"],
    },
    {
        category: "Languages",
        tags: ["English", "Japanese", "Chinese", "Korean", "Spanish", "Burmese", "Thai", "Hindi", "Vietnamese"],
    },
    {
        category: "Academic",
        tags: ["Mathematics", "Physics", "Chemistry", "Biology", "History", "Social Science", "Computer Science"],
    },
    {
        category: "Professional",
        tags: ["Coding", "Content Writing", "Graphic Designing", "Marketing", "Accounting", "Finance", "Content Creation", "Photography", "Video Editing", "Web Development", "App Development"],
    },
    {
        category: "Personal Development",
        tags: ["Mindfulness", "Public Relations", "Social Skills", "Leadership", "Entrepreneurship", "Business", "Public Speaking", "Fitness", "Mental Health"],
    },
    {
        category: "Art",
        tags: ["Dance", "Singing", "Acting", "Beatboxing", "Rapping", "Painting", "Digital Arts"],
    }
];


export const courseTags = courseTagsByCategory.flatMap(category => category.tags);
