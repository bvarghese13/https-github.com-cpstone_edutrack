import { test } from '../../src/fixtures';
import { AdminCoursePage } from '../../src/pages/AdminCoursePage';

const createCourseData = () => ({
    courseTitle: `EDUAutomation Testing${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    description: `EDUAutomation Testing${Date.now()}`,
    editDescription: `EDUAutomation Testing_Updated${Date.now()}`,
});

test.describe('Course Management', () => {
   test.beforeEach(async ({ loginPage, page }) => {

        await loginPage.login(
            process.env.TEST_USER_EMAIL!,
            process.env.TEST_USER_PASSWORD!
        );

        await loginPage.assertLoginSuccess();

    });

    test('Add Course', async ({ page }) => {
        const adminCoursePage = new AdminCoursePage(page);
        const course = createCourseData();

        await adminCoursePage.openAdminPanel();
        await adminCoursePage.clickAddSegment();
        await adminCoursePage.createCourse(course);
        await adminCoursePage.verifyCourseVisible(course.courseTitle);

        await adminCoursePage.deleteCourse(course.courseTitle);
        await adminCoursePage.verifyCourseNotVisible(course.courseTitle);
    });

    test('Update Course', async ({ page }) => {
        const adminCoursePage = new AdminCoursePage(page);
        const course = createCourseData();

        await adminCoursePage.openAdminPanel();
        await adminCoursePage.clickAddSegment();
        await adminCoursePage.createCourse(course);
        await adminCoursePage.verifyCourseVisible(course.courseTitle);

        await adminCoursePage.editCourse(course.courseTitle, course.editDescription);
        await adminCoursePage.verifyCourseUpdateSuccess();
        await adminCoursePage.verifyCourseDescriptionUpdated(course.courseTitle, course.editDescription);

        await adminCoursePage.deleteCourse(course.courseTitle);
        await adminCoursePage.verifyCourseNotVisible(course.courseTitle);
    });

    test('Delete Course', async ({ page }) => {
        const adminCoursePage = new AdminCoursePage(page);
        const course = createCourseData();

        await adminCoursePage.openAdminPanel();
        await adminCoursePage.clickAddSegment();
        await adminCoursePage.createCourse(course);
        await adminCoursePage.verifyCourseVisible(course.courseTitle);

        await adminCoursePage.clickDeleteIcon(course.courseTitle);
        await adminCoursePage.confirmCourseDeletion();
        await adminCoursePage.verifyCourseNotVisible(course.courseTitle);
    });

    //     const adminCoursePage = new AdminCoursePage(page);

    //     await adminCoursePage.openAdminPanel();

    //     await adminCoursePage.verifyCourseVisible(course.updatedName);

    //     await adminCoursePage.deleteCourse();

    //     await adminCoursePage.verifyCourseNotVisible(course.updatedName);

    // });
    });