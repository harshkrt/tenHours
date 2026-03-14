const TermsOfService = () => {
    const brandName = "Ten Hours";
    const websiteURL = "your-website-url.com"; //replace with the actual domain

    return (
        <div className="container mx-auto px-4 py-12 max-w-4xl">
            <div className="prose lg:prose-xl max-w-none">
                <h1>Terms of Service</h1>
                <p><strong>Last updated:</strong> {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>

                <h2>1. Agreement to Terms</h2>
                <p>
                    By accessing and using our website ({websiteURL}), operated by {brandName}, you agree to be bound by these Terms of Service and all applicable laws and regulations. If you do not agree with any of these terms, you are prohibited from using or accessing this site.
                </p>

                <h2>2. Use License</h2>
                <p>
                    Permission is granted to temporarily download one copy of the materials on {brandName}'s website for personal, non-commercial transitory viewing only. This is the grant of a license, not a transfer of title, and under this license you may not:
                </p>
                <ul>
                    <li>modify or copy the materials;</li>
                    <li>use the materials for any commercial purpose, or for any public display;</li>
                    <li>attempt to decompile or reverse engineer any software contained on {brandName}'s website;</li>
                    <li>remove any copyright or other proprietary notations from the materials.</li>
                </ul>

                <h2>3. Disclaimer</h2>
                <p>
                    The materials on {brandName}'s website are provided on an 'as is' basis. {brandName} makes no warranties, expressed or implied, and hereby disclaims and negates all other warranties including, without limitation, implied warranties or conditions of merchantability, fitness for a particular purpose, or non-infringement of intellectual property or other violation of rights.
                </p>
                
                <h2>4. Limitations</h2>
                <p>
                    In no event shall {brandName} or its suppliers be liable for any damages (including, without limitation, damages for loss of data or profit, or due to business interruption) arising out of the use or inability to use the materials on {brandName}'s website, even if {brandName} or a {brandName} authorized representative has been notified orally or in writing of the possibility of such damage.
                </p>

                <h2>5. Products and Pricing</h2>
                <p>
                    All prices for products available on our website are listed in Indian Rupees (INR). We reserve the right to change prices for products displayed at any time and to correct pricing errors that may inadvertently occur. All sales are subject to product availability.
                </p>

                <h2>6. Governing Law</h2>
                <p>
                    These terms and conditions are governed by and construed in accordance with the laws of India and you irrevocably submit to the exclusive jurisdiction of the courts in that State or location.
                </p>
                
                <h2>7. Changes to Terms</h2>
                 <p>
                    {brandName} may revise these Terms of Service for its website at any time without notice. By using this website you are agreeing to be bound by the then current version of these Terms of Service.
                </p>
            </div>
        </div>
    );
};

export default TermsOfService;