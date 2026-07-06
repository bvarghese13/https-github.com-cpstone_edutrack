import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class AdminCoursePage extends BasePage {

    readonly adminPanelLink: Locator;
    readonly addSegmentButton: Locator;

    readonly courseName: Locator;
    readonly courseTitle: Locator;
    //readonly instructor: Locator;
    readonly category: Locator;
    readonly description: Locator;
    readonly editDescription: Locator;
    readonly editModalCloseButton: Locator;
    readonly editModalCancelButton: Locator;

    readonly saveSegmentButton: Locator;

    readonly saveChangesButton: Locator;
    //readonly okButton: Locator;

    //readonly searchTextbox: Locator;

    constructor(page: Page) {
        super(page);

        // Dummy locators
        this.adminPanelLink = page.getByTestId('sidebar-tab-admin-button');
        this.addSegmentButton = page.getByTestId('admin-panel-add-segment-button');

        this.courseName = page.getByTestId('admin-panel-create-modal-title');
        this.courseTitle = page.getByTestId('admin-panel-create-title-input');
    
         //this.courseTitle = page.getByTestId('admin-panel-create-title-input');
        //this.instructor = page.getByTestId('course-instructor-input');
        this.category = page.getByTestId('admin-panel-create-category-select');
        this.description = page.getByTestId('admin-panel-create-description-input');
        this.editDescription = page.getByTestId('admin-panel-edit-description-input');
        this.editModalCloseButton = page.getByTestId('admin-panel-edit-modal-close-button');
        this.editModalCancelButton = page.getByTestId('admin-panel-edit-cancel-button');

        this.saveSegmentButton = page.getByTestId('admin-panel-create-save-button');
        this.saveChangesButton = page.getByTestId('admin-panel-edit-save-button');
        this.deleteModal = page.getByTestId('admin-panel-delete-modal');
        this.deleteConfirmButton = page.getByTestId('admin-panel-delete-confirm-button');
        //this.searchTextbox = page.getByTestId('course-search-input');
    }

    async openAdminPanel() {
        await expect(this.adminPanelLink).toBeVisible();
        await expect(this.adminPanelLink).toBeEnabled();

        await this.adminPanelLink.scrollIntoViewIfNeeded();
        await this.adminPanelLink.click();
    }

    async clickAddSegment() {
        await this.addSegmentButton.click();
    }

    async clickDeleteIcon(courseTitle: string): Promise<void> {
        const row = this.courseRow(courseTitle).first();
        await expect(row).toBeVisible({ timeout: 10000 });

        let deleteButton = row.locator('button[data-testid^="admin-panel-delete-course-button-"]').first();
        if (await deleteButton.count() === 0) {
            deleteButton = row.getByRole('button', { name: 'Extinguish Course' }).first();
        }
        if (await deleteButton.count() === 0) {
            deleteButton = row.locator('[title="Extinguish Course"]').first();
        }
        if (await deleteButton.count() === 0) {
            deleteButton = row.locator('button').last();
        }

        await expect(deleteButton).toBeVisible({ timeout: 10000 });
        await deleteButton.click({ force: true });
        await this.waitForNetworkIdle();
    }

    async confirmCourseDeletion(): Promise<void> {
        await expect(this.deleteModal).toBeVisible({ timeout: 10000 });
        await expect(this.deleteConfirmButton).toBeVisible({ timeout: 10000 });
        await this.deleteConfirmButton.click({ force: true });
        await this.waitForNetworkIdle();
    }

    async createCourse(course:any) {
        await expect(this.courseTitle).toBeVisible({ timeout: 10000 });
        await expect(this.category).toBeVisible({ timeout: 10000 });
        await expect(this.description).toBeVisible({ timeout: 10000 });

        await this.courseTitle.fill(course.courseTitle);
        await this.selectLastCategory();
        await this.description.fill(course.description);
        await expect(this.saveSegmentButton).toBeEnabled({ timeout: 10000 });
        await this.saveSegmentButton.click();

        await this.waitForNetworkIdle();
    }

    //  async editCourse(updatedName:string) {

    //      await this.editButton.first().click();

    //      await this.editcourseCode.fill(course.editcourseCode);
         
    //      await this.saveChangesButton.click();

    //      await this.waitForNetworkIdle();
    //  }

//Bindu
private courseRow(courseTitle: string) {
    return this.page.locator('tr').filter({
        has: this.page.locator(`div[data-testid^="admin-panel-course-title-"]`, {
            hasText: courseTitle,
        }),
    });
}

async editCourse(courseTitle: string, newDescription: string) {
    const row = this.courseRow(courseTitle).first();
    await expect(row).toBeVisible({ timeout: 10000 });

    const editButton = row.locator('button[data-testid^="admin-panel-edit-course-button-"]').first();
    await expect(editButton).toBeVisible({ timeout: 10000 });
    await editButton.click();

    await expect(this.editDescription).toBeVisible({ timeout: 10000 });
    await this.editDescription.fill(newDescription);
    await expect(this.editDescription).toHaveValue(newDescription, { timeout: 10000 });

    await expect(this.saveChangesButton).toBeEnabled({ timeout: 10000 });
    await this.saveChangesButton.click();
    await this.waitForNetworkIdle();
}

private async selectLastCategory(): Promise<void> {
    const options = this.category.locator('option');
    const optionCount = await options.count();
    if (optionCount === 0) {
        throw new Error('No category options found in the create course category select');
    }

    const lastOption = options.nth(optionCount - 1);
    const lastValue = await lastOption.getAttribute('value');
    if (!lastValue) {
        throw new Error('The last category option has no value attribute');
    }

    await this.category.selectOption(lastValue);
}

async verifyCourseUpdateSuccess(): Promise<void> {
    const successToast = this.page.locator('text=/course updated successfully/i').first();
    await expect(successToast).toBeVisible({ timeout: 10000 });
}

async verifyCourseDescriptionUpdated(courseTitle: string, expectedDescription: string): Promise<void> {
    await this.verifyCourseCount(courseTitle, 1);

    const row = this.courseRow(courseTitle).first();
    await expect(row).toBeVisible({ timeout: 10000 });

    const editButton = row.locator('button[data-testid^="admin-panel-edit-course-button-"]').first();
    await expect(editButton).toBeVisible({ timeout: 10000 });
    await editButton.click();

    await expect(this.editDescription).toBeVisible({ timeout: 10000 });
    await expect(this.editDescription).toHaveValue(expectedDescription, { timeout: 10000 });

    if (await this.editModalCancelButton.count() > 0) {
        await this.editModalCancelButton.click();
    } else if (await this.editModalCloseButton.count() > 0) {
        await this.editModalCloseButton.click();
    }

    await this.waitForNetworkIdle();
    await this.verifyCourseCount(courseTitle, 1);
}

async verifyCourseCount(courseTitle: string, expectedCount: number): Promise<void> {
    const row = this.courseRow(courseTitle);
    await expect(row).toHaveCount(expectedCount, { timeout: 10000 });
}

async deleteCourse(courseTitle: string): Promise<void> {
    await this.clickDeleteIcon(courseTitle);
    await this.confirmCourseDeletion();
    await this.verifyCourseNotVisible(courseTitle);
}

async verifyCourseNotVisible(courseTitle: string): Promise<void> {
    const row = this.courseRow(courseTitle);
    await expect(row).toHaveCount(0, { timeout: 20000 });
}

async verifyCourseVisible(Title: string): Promise<void> {
    const row = this.courseRow(Title).first();
    await expect(row).toBeVisible();
}
}
