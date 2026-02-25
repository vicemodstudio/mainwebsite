document.addEventListener('DOMContentLoaded', () => {
    // Smooth scrolling for navigation links
    document.querySelectorAll('nav a').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href.startsWith('#')) { // Only handle local anchors
                e.preventDefault();
                const targetElement = document.querySelector(href);
                if (targetElement) {
                    targetElement.scrollIntoView({
                        behavior: 'smooth'
                    });
                    // Close mobile menu after clicking a link
                    if (window.innerWidth <= 768) {
                        const navLinks = document.querySelector('.nav-links');
                        const burgerMenu = document.querySelector('.burger-menu');
                        navLinks.classList.remove('active');
                        burgerMenu.classList.remove('active');
                    }
                }
            }
        });
    });

    // Mobile navigation toggle
    const burgerMenu = document.querySelector('.burger-menu');
    const navLinks = document.querySelector('.nav-links');

    if (burgerMenu) { // Check if burgerMenu exists (it won't on order.html/contact.html if they don't have header)
        burgerMenu.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            burgerMenu.classList.toggle('active');
        });
    }

    // Accordion functionality for project details
    const accordionHeaders = document.querySelectorAll('.accordion-header');

    accordionHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const accordionItem = header.parentElement;
            const accordionContent = header.nextElementSibling;

            // Toggle active class on header
            header.classList.toggle('active');
            // Toggle active class on content (for max-height and padding transition)
            accordionContent.classList.toggle('active');

            if (accordionContent.classList.contains('active')) {
                // If active, set max-height to scrollHeight to enable transition
                accordionContent.style.maxHeight = accordionContent.scrollHeight + "px";
            } else {
                accordionContent.style.maxHeight = "0";
            }
        });
    });

    // Fade-in animation on scroll
    const faders = document.querySelectorAll('.fade-in');

    const appearOptions = {
        threshold: 0.3, // Element is 30% in view
        rootMargin: "0px 0px -50px 0px" // Start appearing earlier
    };

    const appearOnScroll = new IntersectionObserver(function(entries, appearOnScroll) {
        entries.forEach(entry => {
            if (!entry.isIntersecting) {
                return;
            } else {
                entry.target.classList.add('active');
                appearOnScroll.unobserve(entry.target);
            }
        });
    }, appearOptions);

    faders.forEach(fader => {
        appearOnScroll.observe(fader);
    });

    // Gmail visibility toggle and copy functionality
    const gmailToggle = document.getElementById('gmail-toggle');
    const gmailAddressDiv = document.getElementById('gmail-address');
    const gmailText = document.getElementById('gmail-text');
    const copyIcon = document.querySelector('.copy-icon');

    if (gmailToggle && gmailAddressDiv && gmailText && copyIcon) {
        gmailToggle.addEventListener('click', (e) => {
            e.preventDefault(); // Prevent default link behavior
            gmailAddressDiv.classList.toggle('active');
        });

        copyIcon.addEventListener('click', () => {
            navigator.clipboard.writeText(gmailText.textContent)
                .then(() => {
                    alert('Gmail address copied to clipboard!');
                    // Optional: Provide visual feedback like a temporary checkmark
                    copyIcon.classList.remove('fa-copy');
                    copyIcon.classList.add('fa-check');
                    setTimeout(() => {
                        copyIcon.classList.remove('fa-check');
                        copyIcon.classList.add('fa-copy');
                    }, 1500);
                })
                .catch(err => {
                    console.error('Failed to copy text: ', err);
                });
        });
    }

    // --- Removed dynamic contact fields as they are not present in current HTML structure ---
    // If you decide to re-add dynamic contact input fields (e.g., "Add More Contacts"),
    // you would need to uncomment and adapt this section.
    /*
    const addContactButton = document.querySelector('.add-contact-btn');
    const contactInputsContainer = document.getElementById('contact-inputs-container');

    if (addContactButton && contactInputsContainer) {
        addContactButton.addEventListener('click', () => {
            const newContactGroup = document.createElement('div');
            newContactGroup.classList.add('form-group', 'contact-input-group');
            newContactGroup.innerHTML = `
                <label>Other Contact:</label>
                <input type="text" name="other_contact_name[]" placeholder="e.g., WhatsApp" style="margin-bottom: 10px;">
                <input type="text" name="other_contact_value[]" placeholder="e.g., +1234567890" style="margin-bottom: 10px;">
                <button type="button" class="remove-contact-btn btn-secondary">Remove</button>
            `;
            contactInputsContainer.appendChild(newContactGroup);

            // Add event listener to the new remove button
            newContactGroup.querySelector('.remove-contact-btn').addEventListener('click', function() {
                newContactGroup.remove();
            });
        });
    }
    */
    // ------------------------------------------------------------------------------------------


    // Form Submission with Loading and Confirmation
    const contactForm = document.getElementById('contactForm');
    const orderForm = document.getElementById('orderForm');

    const handleFormSubmit = (event, formType) => {
        event.preventDefault(); // Prevent default form submission

        const currentForm = event.target;
        const currentFormContainer = currentForm.closest('.form-container'); // Get the parent container of the form
        const confirmationMessage = currentFormContainer.querySelector('.confirmation-message'); // Find the confirmation message within *this* container
        const spinner = confirmationMessage.querySelector('.loading-spinner');
        const tick = confirmationMessage.querySelector('.animated-tick');
        const confirmationTitle = confirmationMessage.querySelector('#confirmation-title');
        const confirmationText = confirmationMessage.querySelector('#confirmation-text');

        // Collect form data
        const formData = new FormData(currentForm);
        const data = Object.fromEntries(formData.entries());

        // Hide the form completely
        currentForm.style.display = 'none';

        // Show the confirmation container (which is initially hidden by CSS)
        confirmationMessage.style.display = 'block';
        // Trigger reflow to ensure transition works
        void confirmationMessage.offsetWidth;
        confirmationMessage.classList.add('show');

        spinner.style.display = 'block'; // Show spinner
        if (tick) tick.classList.remove('active'); // Reset tick

        // Simulate processing delay
        setTimeout(() => {
            spinner.style.display = 'none'; // Hide spinner
            if (tick) tick.classList.add('active'); // Show tick

            // Update confirmation text
            confirmationTitle.textContent = 'Opening Gmail...';
            confirmationText.textContent = 'Send your mod order directly via Gmail.com...';

            // Construct Gmail URL
            let subject = '';
            let body = '';

            if (formType === 'contact') {
                subject = `Contact Inquiry: ${data.subject}`;
                body = `Name: ${data.name}
Email: ${data.email}
Contact: ${data.contact_preference_type}: ${data.contact_preference_value}

Message:
${data.message}`;
            } else if (formType === 'order') {
                subject = `New Mod Order from ${data.name}`;
                body = `Hello ViceModStudio,
I would like to place a mod order. My details are below:

Name: ${data.name}

Email: ${data.email}

Preferred Contact: ${data.contact_preference_type}: ${data.contact_preference_value}

Quantity of Mods: ${data.num_mods}

Name of Mod(s): ${data.mod_name}

Detailed Mod Idea:
${data.description}

Other Instructions:
${data.other_instructions || '(None entered)'}

Looking forward to your response.
Thank you.`;
            }

            const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=vicemodstudio123@gmail.com&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

            // Open in new tab after a slight delay to let the user see the tick
            setTimeout(() => {
                window.open(gmailUrl, '_blank');
            }, 1500);

        }, 1500); // 1.5s simulated delay
    };

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => handleFormSubmit(e, 'contact'));
    }

    if (orderForm) {
        orderForm.addEventListener('submit', (e) => handleFormSubmit(e, 'order'));
    }

});

// Global function for burger menu (needed for pages with header but no main script body)
function toggleMenu() {
    const navLinks = document.querySelector('.nav-links');
    const burgerMenu = document.querySelector('.burger-menu');
    if (navLinks && burgerMenu) {
        navLinks.classList.toggle('active');
        burgerMenu.classList.toggle('active');
    }
}