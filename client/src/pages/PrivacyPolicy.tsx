const PrivacyPolicy = () => {
    const brandName = "Ten Hours";
    const contactEmail = "anjanraj814102@gmail.com";

    return (
        <div className="container mx-auto px-4 py-12 max-w-4xl">
            <div className="prose lg:prose-xl max-w-none">
                <h1>Privacy Policy</h1>
                <p><strong>Last updated:</strong> {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>

                <p>
                    {brandName} ("us", "we", or "our") operates this website. This page informs you of our policies regarding the collection, use, and disclosure of personal data when you use our Service and the choices you have associated with that data.
                </p>

                <h2>1. Information Collection and Use</h2>
                <p>
                    We collect several different types of information for various purposes to provide and improve our Service to you. This may include, but is not limited to:
                </p>
                <ul>
                    <li>Email address</li>
                    <li>First name and last name</li>
                    <li>Phone number</li>
                    <li>Address, State, Province, ZIP/Postal code, City</li>
                    <li>Cookies and Usage Data</li>
                </ul>

                <h2>2. Use of Data</h2>
                <p>
                    {brandName} uses the collected data for various purposes:
                </p>
                <ul>
                    <li>To provide and maintain our Service</li>
                    <li>To notify you about changes to our Service</li>
                    <li>To process your orders and manage your account</li>
                    <li>To provide customer support</li>
                    <li>To gather analysis or valuable information so that we can improve our Service</li>
                </ul>

                <h2>3. Data Security</h2>
                <p>
                    The security of your data is important to us but remember that no method of transmission over the Internet or method of electronic storage is 100% secure. While we strive to use commercially acceptable means to protect your Personal Data, we cannot guarantee its absolute security.
                </p>

                <h2>4. Service Providers</h2>
                <p>
                    We may employ third-party companies and individuals to facilitate our Service ("Service Providers"), such as payment gateways (e.g., Cashfree) and email service providers (e.g., Brevo). These third parties have access to your Personal Data only to perform these tasks on our behalf and are obligated not to disclose or use it for any other purpose.
                </p>

                <h2>5. Changes to This Privacy Policy</h2>
                <p>
                    We may update our Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page. You are advised to review this Privacy Policy periodically for any changes.
                </p>
                
                <h2>6. Contact Us</h2>
                <p>
                    If you have any questions about this Privacy Policy, please contact us by email at <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
                </p>
            </div>
        </div>
    );
};

export default PrivacyPolicy;