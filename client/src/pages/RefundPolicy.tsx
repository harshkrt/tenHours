const RefundPolicy = () => {
    const brandName = "Ten Hours";
    const contactEmail = "anjanraj814102@gmail.com";
    return (
        <div className="container mx-auto px-4 py-12 max-w-4xl">
            <div className="prose lg:prose-xl max-w-none">
                <h1>Refund and Return Policy</h1>
                <p><strong>Last updated:</strong> {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>

                <h2>Overview</h2>
                <p>
                    At {brandName}, we strive to ensure our customers are completely satisfied with their purchases. Due to the personal and hygienic nature of our products (sanitary pads), we have a specific policy for returns and refunds.
                </p>

                <h2>1. Returns</h2>
                <p>
                    For hygiene and safety reasons, we do not accept returns on sanitary pads that have been opened or used.
                </p>
                <p>
                    We will only accept returns for products that were damaged upon arrival or if the wrong product was delivered. To be eligible for a return, your item must be unused, in its original packaging, and in the same condition that you received it.
                </p>
                <p>
                    To initiate a return for a damaged or incorrect item, you must contact us at <a href={`mailto:${contactEmail}`}>{contactEmail}</a> within 48 hours of receiving your order, including photographic evidence of the issue.
                </p>
                
                <h2>2. Refunds</h2>
                <p>
                    Once your return is received and inspected, we will send you an email to notify you that we have received your returned item. We will also notify you of the approval or rejection of your refund.
                </p>
                <p>
                    If you are approved, your refund will be processed, and a credit will automatically be applied to your original method of payment within 7-10 business days.
                </p>

                <h2>3. Shipping Costs</h2>
                <p>
                    You will be responsible for paying for your own shipping costs for returning your item unless the return is due to our error (damaged or incorrect item). Original shipping costs are non-refundable.
                </p>
                
                <h2>4. Contact Information</h2>
                <p>
                    For any questions regarding refunds and returns, please contact our support team at <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
                </p>
            </div>
        </div>
    );
};

export default RefundPolicy;