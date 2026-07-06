import { test } from '../../src/fixtures';
import { AdminCoursePage } from '../../src/pages/AdminCoursePage';

const createCourseData = () => ({
    courseTitle: `E2E Test-Course-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    description: `E2E Test description ${Date.now()}`,
    editDescription: `E2E Test updated description ${Date.now()}`,
});

test('Course management end-to-end: add, update, delete', async ({ loginPage, page }) => {
    const adminCoursePage = new AdminCoursePage(page);
    const course = createCourseData();

    await loginPage.login(process.env.TEST_USER_EMAIL!, process.env.TEST_USER_PASSWORD!);
    await loginPage.assertLoginSuccess();

    await adminCoursePage.openAdminPanel();
    await adminCoursePage.clickAddSegment();
    await adminCoursePage.createCourse(course);
    await adminCoursePage.verifyCourseVisible(course.courseTitle);

    await adminCoursePage.editCourse(course.courseTitle, course.editDescription);
    await adminCoursePage.verifyCourseUpdateSuccess();

    await adminCoursePage.clickDeleteIcon(course.courseTitle);
    await adminCoursePage.confirmCourseDeletion();
    await adminCoursePage.verifyCourseNotVisible(course.courseTitle);
});
