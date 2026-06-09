import { expect, FrameLocator, Locator, Page } from "@playwright/test";
import { BasePage } from "../BasePage";

export class IFramePage extends BasePage{
    // Locators
    readonly editorFrame: FrameLocator;
    readonly editorBody: Locator;

    constructor(page: Page) {
        super(page);
        this.editorFrame = page.frameLocator('#mce_0_ifr');
        this.editorBody = this.editorFrame.locator('#tinymce');
    }

    // Methods

    async goto() {
        await this.page.goto('/iframe');
    }

    async typeInEditor(text: string) {
        // The editor is in read-only mode by default, so we need to enable editing before we can type into it.
        await this.page.evaluate(() => {
            // TinyMCE renders its editable content inside an iframe; locate it by its default ID
            const iframe = document.getElementById('mce_0_ifr') as HTMLIFrameElement;

            // Access the editor's body element within the iframe's document
            const body = iframe.contentDocument!.getElementById('tinymce')!;

            // Re-enable editing on the body
            body.setAttribute('contenteditable', 'true');

            // Remove the CSS class that visually and functionally marks the editor as read-only.
            body.classList.remove('mce-content-readonly');

            // Hide the auxiliary TinyMCE overlay (toolbar/popups container) to prevent it
            // from intercepting pointer events during automated interaction.
            const overlay = document.querySelector('.tox-tinymce-aux') as HTMLElement;
            if (overlay) overlay.style.display = 'none';
        });
        
        await this.editorBody.fill(text);
    }


    async assertEditorContains(text: string) {
        await expect(this.editorBody).toContainText(text);
    }
}
