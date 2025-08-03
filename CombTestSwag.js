describe('Swag Labs Complete Test Suite', () => {
    const config = {
        baseUrl: 'https://www.saucedemo.com',
        targetPage: '/inventory.html',
        cartPage: '/cart.html',
        checkoutPage: '/checkout-step-one.html',
        checkoutOverviewPage: '/checkout-step-two.html',
        checkoutCompletePage: '/checkout-complete.html',
        username: 'standard_user',
        password: 'secret_sauce',
        firstName: 'John',
        lastName: 'Doe',
        postalCode: '12345',
        usernameFieldSelector: '#user-name',
        passwordFieldSelector: '#password',
        loginButtonSelector: '#login-button',
        addToCartButtons: [
            '[data-test="add-to-cart-sauce-labs-backpack"]',
            '[data-test="add-to-cart-sauce-labs-bike-light"]',
            '[data-test="add-to-cart-sauce-labs-bolt-t-shirt"]',
            '[data-test="add-to-cart-sauce-labs-fleece-jacket"]'
        ],
        productNames: [
            'Sauce Labs Backpack',
            'Sauce Labs Bike Light',
            'Sauce Labs Bolt T-Shirt',
            'Sauce Labs Fleece Jacket'
        ],
        errorIconSelector: '.error_icon',
        productSortContainer: '[data-test="product-sort-container"]',
        inventoryItemPrice: '.inventory_item_price',
        inventoryItemName: '.inventory_item_name',
        activeOption: '[data-test="active-option"]',
        errorButtonSelector: '.error-button',
        passwordFieldTypeSelector: '#password',
        cartCountSelector: '.shopping_cart_link',
        cartButtonSelector: '.shopping_cart_link',
        cartItemSelector: '.cart_item',
        cartItemNameSelector: '.inventory_item_name',
        checkoutButtonSelector: '[data-test="checkout"]',
        continueButtonSelector: '[data-test="continue"]',
        firstNameSelector: '[data-test="firstName"]',
        lastNameSelector: '[data-test="lastName"]',
        postalCodeSelector: '[data-test="postalCode"]',
        errorMessageSelector: '[data-test="error"]',
        finishButtonSelector: '[data-test="finish"]',
        completeHeaderSelector: '[data-test="complete-header"]',
        backHomeButtonSelector: '[data-test="back-to-products"]',
        continueShoppingSelector: '[data-test="continue-shopping"]',
        menuButtonSelector: '#react-burger-menu-btn',
        logoutButtonSelector: '#logout_sidebar_link',
        socialTwitter: '[data-test="social-twitter"]',
        socialFacebook: '[data-test="social-facebook"]',
        socialLinkedin: '[data-test="social-linkedin"]'
    };

    before(async () => {
        await browser.url(config.baseUrl);
        await browser.maximizeWindow();
    });

    it('Test 1: Verify login error with valid username and invalid password', async () => {
        await browser.url(config.baseUrl);
        await $(config.usernameFieldSelector).setValue(config.username);
        await $(config.passwordFieldSelector).setValue('invalid_password');
        await $(config.loginButtonSelector).click();
        const errorIcons = await $$(config.errorIconSelector);
        if (errorIcons.length !== 2) {
            throw new Error(`✖ Failed: Expected 2 error icons but found ${errorIcons.length}`);
        }
        const usernameField = await $(config.usernameFieldSelector);
        const passwordField = await $(config.passwordFieldSelector);
        const usernameHasError = await usernameField.getAttribute('class').then(c => c.includes('error'));
        const passwordHasError = await passwordField.getAttribute('class').then(c => c.includes('error'));
        if (!usernameHasError || !passwordHasError) {
            throw new Error('✖ Failed: Input fields not highlighted with error');
        }
        const errorMessage = await $(config.errorMessageSelector).getText();
        const expectedError = 'Epic sadface: Username and password do not match any user in this service';
        if (errorMessage !== expectedError) {
            throw new Error(`✖ Failed: Expected "${expectedError}" but got "${errorMessage}"`);
        }
    });

    it('Test 2: Verify error message can be closed', async () => {
        const errorButton = await $(config.errorButtonSelector);
        await errorButton.waitForClickable();
        await errorButton.click();
        const isErrorDisplayed = await $(config.errorMessageSelector).isDisplayed().catch(() => false);
        if (isErrorDisplayed) {
            throw new Error('✖ Failed: Error message still displayed');
        }
        const errorIcons = await $$(config.errorIconSelector);
        if (errorIcons.length !== 0) {
            throw new Error(`✖ Failed: ${errorIcons.length} error icons still present`);
        }
    });

    it('Test 3: Verify login error with invalid username and valid password', async () => {
        await browser.url(config.baseUrl);
        await $(config.usernameFieldSelector).setValue('invalid_user');
        await $(config.passwordFieldSelector).setValue(config.password);
        await $(config.loginButtonSelector).click();
        const errorMessage = await $(config.errorMessageSelector).getText();
        const expectedError = 'Epic sadface: Username and password do not match any user in this service';
        if (errorMessage !== expectedError) {
            throw new Error(`✖ Failed: Expected "${expectedError}" but got "${errorMessage}"`);
        }
    });

    it('Test 4: Verify password field masking', async () => {
        await browser.url(config.baseUrl);
        await $(config.passwordFieldSelector).setValue(config.password);
        const passwordFieldType = await $(config.passwordFieldTypeSelector).getAttribute('type');
        if (passwordFieldType !== 'password') {
            throw new Error(`✖ Failed: Password is not masked (type: ${passwordFieldType})`);
        }
        await $(config.passwordFieldSelector).clearValue();
    });

    it('Test 5: Verify unauthorized access redirect', async () => {
        await browser.url(`${config.baseUrl}${config.targetPage}`);
        const currentUrl = await browser.getUrl();
        if (currentUrl.includes(config.targetPage)) {
            throw new Error('✖ Failed: Was able to access inventory page without login');
        }
    });

    it('Test 6: Verify cart functionality', async () => {
        await $(config.usernameFieldSelector).setValue(config.username);
        await $(config.passwordFieldSelector).setValue(config.password);
        await browser.pause(1000);
        await $(config.loginButtonSelector).click();
        await browser.waitUntil(
            async () => (await browser.getUrl()).includes(config.targetPage),
            { timeout: 5000 }
        );
        const cartLink = await $(config.cartCountSelector);
        for (let i = 0; i < config.addToCartButtons.length; i++) {
            const button = await $(config.addToCartButtons[i]);
            await button.click();
            await browser.waitUntil(
                async () => (await cartLink.getText()) === `${i+1}`,
                { timeout: 3000 }
            );
        }
    });

    it('Test 7: Verify cart contents', async () => {
        await $(config.cartButtonSelector).click();
        await browser.waitUntil(
            async () => (await browser.getUrl()).includes(config.cartPage),
            { timeout: 5000 }
        );
        const cartItems = await $$(config.cartItemSelector);
        if (cartItems.length !== config.addToCartButtons.length) {
            throw new Error(`✖ Failed: Expected ${config.addToCartButtons.length} items, found ${cartItems.length}`);
        }
        const cartItemNames = [];
        for (const item of cartItems) {
            const name = await item.$(config.cartItemNameSelector).getText();
            cartItemNames.push(name);
        }
        for (const expectedName of config.productNames) {
            if (!cartItemNames.includes(expectedName)) {
                throw new Error(`✖ Failed: Missing product "${expectedName}" in cart`);
            }
        }
    });

    it('Test 8: Verify checkout initiation', async () => {
        await $(config.checkoutButtonSelector).click();
        await browser.waitUntil(
            async () => (await browser.getUrl()).includes(config.checkoutPage),
            { timeout: 5000 }
        );
    });

    it('Test 9: Verify form validation', async () => {
        const continueButton = await $(config.continueButtonSelector);
        await continueButton.click();
        await verifyErrorDisplayed('empty form');
        await $(config.firstNameSelector).setValue(config.firstName);
        await continueButton.click();
        await verifyErrorDisplayed('first name only');
        await $(config.lastNameSelector).setValue(config.lastName);
        await continueButton.click();
        await verifyErrorDisplayed('first and last name');
        await $(config.postalCodeSelector).setValue(config.postalCode);
        await continueButton.click();
        await browser.waitUntil(
            async () => (await browser.getUrl()).includes(config.checkoutOverviewPage),
            { timeout: 5000 }
        );

        async function verifyErrorDisplayed(testCase) {
            await browser.waitUntil(
                async () => {
                    const errorDisplayed = await $(config.errorMessageSelector).isDisplayed();
                    const currentUrl = await browser.getUrl();
                    return errorDisplayed && currentUrl.includes(config.checkoutPage);
                },
                { timeout: 5000, timeoutMsg: `Error not displayed for ${testCase}` }
            );
        }
    });

    it('Test 10: Verify item total matches cart contents', async () => {
        let expectedTotal = 0;
        const priceElements = await $$('.inventory_item_price');
        for (const element of priceElements) {
            const price = parseFloat((await element.getText()).replace('$', ''));
            expectedTotal += price;
        }
        const itemTotalText = await $('.summary_subtotal_label').getText();
        const displayedTotal = parseFloat(itemTotalText.match(/\d+\.\d+/)[0]);
        if (Math.abs(expectedTotal - displayedTotal) >= 0.01) {
            throw new Error(`✖ Failed: Expected $${expectedTotal.toFixed(2)} but saw $${displayedTotal.toFixed(2)}`);
        }
    });

    it('Test 11: Verify successful order completion', async () => {
        await $(config.finishButtonSelector).click();
        await browser.waitUntil(
            async () => (await browser.getUrl()).includes(config.checkoutCompletePage),
            { timeout: 5000 }
        );
        const completeHeader = await $(config.completeHeaderSelector);
        await completeHeader.waitForDisplayed();
        if (!(await completeHeader.getText()).includes('Thank you for your order!')) {
            throw new Error('✖ Failed: Order completion message not found');
        }
    });

    it('Test 12: Verify Back Home button functionality', async () => {
        await $(config.backHomeButtonSelector).click();
        await browser.waitUntil(
            async () => (await browser.getUrl()).includes(config.targetPage),
            { timeout: 5000 }
        );
    });

    it('Test 13: Verify cart reset after checkout', async () => {
        for (const selector of config.addToCartButtons) {
            const button = await $(selector);
            if ((await button.getText()) !== 'Add to cart') {
                throw new Error(`✖ Failed: Button ${selector} not reset`);
            }
        }
        const isBadgeDisplayed = await $('.shopping_cart_badge').isDisplayed().catch(() => false);
        if (isBadgeDisplayed) {
            throw new Error('✖ Failed: Cart badge still displayed');
        }
    });

    it('Test 14: Verify empty cart and Continue Shopping', async () => {
        await $(config.cartButtonSelector).click();
        await browser.waitUntil(
            async () => (await browser.getUrl()).includes(config.cartPage),
            { timeout: 5000 }
        );
        const cartItems = await $$(config.cartItemSelector);
        if (cartItems.length !== 0) {
            throw new Error(`✖ Failed: Found ${cartItems.length} items in cart`);
        }
        await $(config.continueShoppingSelector).click();
        await browser.waitUntil(
            async () => (await browser.getUrl()).includes(config.targetPage),
            { timeout: 5000 }
        );
    });

    after(async () => {
        const currentUrl = await browser.getUrl();
        if (!currentUrl.includes('index.html') && currentUrl !== config.baseUrl) {
            try {
                await $(config.menuButtonSelector).waitForClickable({ timeout: 3000 }).click();
                await browser.pause(1000);
                await $(config.logoutButtonSelector).waitForClickable({ timeout: 3000 }).click();
                await browser.waitUntil(
                    async () => (await browser.getUrl()) === config.baseUrl,
                    { timeout: 5000 }
                );
            } catch (error) {
            }
        }
    });

    it('Test 15: Verify inventory sorting filters and set Price High to Low', async () => {
        await browser.waitUntil(
            async () => (await browser.getUrl()).includes(config.targetPage),
            { timeout: 5000 }
        );
        const initialNames = await getProductNames();
        const initialPrices = await getProductPrices();
        await testSortOption('az', 'Name (A to Z)', verifyNamesAscending);
        await testSortOption('za', 'Name (Z to A)', verifyNamesDescending);
        await testSortOption('lohi', 'Price (low to high)', verifyPricesAscending);
        const sortDropdown = await $(config.productSortContainer);
        await sortDropdown.selectByAttribute('value', 'hilo');
        await browser.waitUntil(
            async () => (await $(config.activeOption).getText()) === 'Price (high to low)',
            { timeout: 3000 }
        );
        config.lastSortFilter = 'Price (high to low)';

        async function getProductNames() {
            return await $$(config.inventoryItemName).map(async el => await el.getText());
        }

        async function getProductPrices() {
            return await $$(config.inventoryItemPrice).map(async el => parseFloat((await el.getText()).replace('$', '')));
        }

        async function testSortOption(value, optionText, verificationFn) {
            const sortDropdown = await $(config.productSortContainer);
            await sortDropdown.selectByAttribute('value', value);
            await browser.waitUntil(
                async () => (await $(config.activeOption).getText()) === optionText,
                { timeout: 3000 }
            );
            await verificationFn();
        }

        async function verifyPricesAscending() {
            const prices = await getProductPrices();
            for (let i = 0; i < prices.length - 1; i++) {
                if (prices[i] > prices[i + 1]) {
                    throw new Error(`✖ Prices not in ascending order: ${prices[i]} > ${prices[i + 1]}`);
                }
            }
        }

        async function verifyPricesDescending() {
            const prices = await getProductPrices();
            for (let i = 0; i < prices.length - 1; i++) {
                if (prices[i] < prices[i + 1]) {
                    throw new Error(`✖ Prices not in descending order: ${prices[i]} < ${prices[i + 1]}`);
                }
            }
        }

        async function verifyNamesAscending() {
            const names = await getProductNames();
            for (let i = 0; i < names.length - 1; i++) {
                if (names[i].localeCompare(names[i + 1]) > 0) {
                    throw new Error(`✖ Names not in A-Z order: "${names[i]}" > "${names[i + 1]}"`);
                }
            }
        }

        async function verifyNamesDescending() {
            const names = await getProductNames();
            for (let i = 0; i < names.length - 1; i++) {
                if (names[i].localeCompare(names[i + 1]) < 0) {
                    throw new Error(`✖ Names not in Z-A order: "${names[i]}" < "${names[i + 1]}"`);
                }
            }
        }
    });

    it('Test 16: Verify social media links functionality', async () => {
        await browser.waitUntil(
            async () => (await browser.getUrl()).includes(config.targetPage),
            { timeout: 5000 }
        );
        await $('footer').scrollIntoView();
        await browser.pause(500);
        await testSocialLink(
            config.socialTwitter,
            'https://x.com/saucelabs',
            'Twitter'
        );
        await testSocialLink(
            config.socialFacebook,
            'https://www.facebook.com/saucelabs',
            'Facebook'
        );
        await testSocialLink(
            config.socialLinkedin,
            'https://www.linkedin.com/company/sauce-labs/',
            'LinkedIn'
        );

        async function testSocialLink(selector, expectedUrl, platformName) {
            const mainWindow = await browser.getWindowHandle();
            const socialLink = await $(selector);
            await socialLink.waitForClickable();
            await socialLink.click();
            await browser.waitUntil(
                async () => (await browser.getWindowHandles()).length === 2,
                { timeout: 5000 }
            );
            const handles = await browser.getWindowHandles();
            const newWindow = handles.find(handle => handle !== mainWindow);
            await browser.switchToWindow(newWindow);
            const currentUrl = await browser.getUrl();
            if (!currentUrl.includes(expectedUrl)) {
                throw new Error(`✖ Failed: ${platformName} URL mismatch\nExpected: ${expectedUrl}\nActual: ${currentUrl}`);
            }
            await browser.closeWindow();
            await browser.switchToWindow(mainWindow);
            await browser.waitUntil(
                async () => (await browser.getUrl()).includes(config.targetPage),
                { timeout: 3000 }
            );
        }
    });

    it('Test 17: Add random items to cart and logout', async () => {
        await browser.waitUntil(
            async () => (await browser.getUrl()).includes(config.targetPage),
            { timeout: 5000 }
        );
        config.productSelectors = {
            'Sauce Labs Backpack': '[data-test="add-to-cart-sauce-labs-backpack"]',
            'Sauce Labs Bike Light': '[data-test="add-to-cart-sauce-labs-bike-light"]',
            'Sauce Labs Bolt T-Shirt': '[data-test="add-to-cart-sauce-labs-bolt-t-shirt"]',
            'Sauce Labs Fleece Jacket': '[data-test="add-to-cart-sauce-labs-fleece-jacket"]'
        };
        const itemsToAdd = await selectRandomItems(2);
        config.selectedItems = itemsToAdd;
        await $(config.menuButtonSelector).click();
        await $(config.logoutButtonSelector).waitForClickable();
        await $(config.logoutButtonSelector).click();

        async function selectRandomItems(count) {
            const productNames = Object.keys(config.productSelectors);
            const shuffled = [...productNames].sort(() => 0.5 - Math.random());
            const selected = shuffled.slice(0, count);
            for (const itemName of selected) {
                const selector = config.productSelectors[itemName];
                await $(selector).click();
            }
            return selected;
        }
    });

    it('Test 18: Verify fields empty after logout', async () => {
        const usernameValue = await $(config.usernameFieldSelector).getValue();
        const passwordValue = await $(config.passwordFieldSelector).getValue();
        if (usernameValue !== '' || passwordValue !== '') {
            throw new Error(`✖ Failed: Fields not empty (username: "${usernameValue}", password: "${passwordValue}")`);
        }
    });

    it('Test 19: Verify inventcart persistence after login', async () => {
        await $(config.usernameFieldSelector).setValue(config.username);
        await $(config.passwordFieldSelector).setValue(config.password);
        await $(config.loginButtonSelector).click();
        await browser.waitUntil(
            async () => (await browser.getUrl()).includes(config.targetPage),
            { timeout: 5000 }
        );
        const cartCount = await $(config.cartCountSelector).getText();
        if (parseInt(cartCount) !== config.selectedItems.length) {
            throw new Error(`✖ Failed: Cart badge shows ${cartCount}, expected ${config.selectedItems.length}`);
        }
        config.lastSortFilter = await $(config.activeOption).getText();
    });

    it('Test 20: Verify cart contents and filter persistence after login', async () => {
        await $(config.cartButtonSelector).click();
        await browser.waitUntil(
            async () => (await browser.getUrl()).includes(config.cartPage),
            { timeout: 5000 }
        );
        const cartItems = await $$(config.cartItemSelector);
        if (cartItems.length !== config.selectedItems.length) {
            throw new Error(`✖ Failed: Expected ${config.selectedItems.length} items but found ${cartItems.length}`);
        }
        const cartItemNames = [];
        for (const item of cartItems) {
            const name = await item.$(config.cartItemNameSelector).getText();
            cartItemNames.push(name);
        }
        const allItemsCorrect = config.selectedItems.every(name => cartItemNames.includes(name));
        if (!allItemsCorrect) {
            throw new Error(`✖ Failed: Cart items mismatch\nExpected: ${config.selectedItems}\nFound: ${cartItemNames}`);
        }
        await $(config.continueShoppingSelector).click();
        await browser.waitUntil(
            async () => (await browser.getUrl()).includes(config.targetPage),
            { timeout: 5000 }
        );
        const currentFilter = await $(config.activeOption).getText();
        const expectedFilter = 'Price (high to low)';
        if (currentFilter !== expectedFilter) {
            throw new Error(`✖ Failed: Filter not persisted\nExpected: ${expectedFilter}\nActual: ${currentFilter}`);
        }
    });

    it('Test 21: Verify checkout fails with empty cart', async () => {
        await browser.waitUntil(
            async () => (await browser.getUrl()).includes(config.targetPage),
            { timeout: 5000 }
        );
        const currentFilter = await $(config.activeOption).getText();
        if (currentFilter !== 'Price (high to low)') {
            await $(config.productSortContainer).selectByAttribute('value', 'hilo');
            await browser.waitUntil(
                async () => (await $(config.activeOption).getText()) === 'Price (high to low)',
                { timeout: 3000 }
            );
        }
        await $(config.cartButtonSelector).click();
        await browser.waitUntil(
            async () => (await browser.getUrl()).includes(config.cartPage),
            { timeout: 5000 }
        );
        const removeButtons = await $$('.cart_button');
        for (const button of removeButtons) {
            await button.click();
            await browser.pause(300);
        }
        const cartItems = await $$(config.cartItemSelector);
        if (cartItems.length !== 0) {
            throw new Error(`✖ Failed: Cart should be empty but has ${cartItems.length} items`);
        }
        await $(config.checkoutButtonSelector).click();
        await browser.waitUntil(
            async () => (await browser.getUrl()).includes(config.checkoutPage),
            { timeout: 5000 }
        );
        await $(config.firstNameSelector).setValue(config.firstName);
        await $(config.lastNameSelector).setValue(config.lastName);
        await $(config.postalCodeSelector).setValue(config.postalCode);
        await $(config.continueButtonSelector).click();
        const currentUrl = await browser.getUrl();
        if (currentUrl.includes(config.checkoutOverviewPage)) {
            await $(config.finishButtonSelector).click();
            const completeHeader = await $(config.completeHeaderSelector).getText();
            if (completeHeader.includes('Thank you for your order!')) {
                throw new Error('✖ Failed: Completed checkout with empty cart');
            }
        }
        if (!currentUrl.includes(config.checkoutPage)) {
            throw new Error(`✖ Failed: Unexpected page reached: ${currentUrl}`);
        }
        await $(config.menuButtonSelector).click();
        await $(config.backHomeButtonSelector).waitForClickable();
        await $(config.backHomeButtonSelector).click();
        await browser.waitUntil(
            async () => (await browser.getUrl()).includes(config.targetPage),
            { timeout: 5000 }
        );
    });
});