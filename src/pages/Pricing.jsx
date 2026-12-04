import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

function Pricing() {
    const { user, setUser } = useAuth();
    const navigate = useNavigate();

    const [subscription, setSubscription] = useState('Free');
    const [loading, setLoading] = useState(true);
    const [upgrading, setUpgrading] = useState(false);
    const [showModal, setShowModal] = useState(false);

    const [fullName, setFullName] = useState('');
    const [cardNumber, setCardNumber] = useState('');
    const [expiry, setExpiry] = useState('');
    const [cvv, setCvv] = useState('');

    // Get the current user's subscription from the backend
    useEffect(() => {
        let active = true;

        const fetchSubscription = async () => {
            setLoading(true);

            if (!user) {
                setSubscription('Free');
                setLoading(false);
                return;
            }

            try {
                const token = localStorage.getItem('token');

                const response = await fetch(
                    'http://localhost:5000/subscription',
                    {
                        method: 'GET',
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || 'Could not load subscription.'
                    );
                }

                if (active) {
                    setSubscription(data.subscription || 'Free');
                }

            } catch (error) {
                console.error('Error fetching subscription:', error);

                if (active) {
                    alert(error.message);
                }

            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        fetchSubscription();

        return () => {
            active = false;
        };

    }, [user]);

    // Open the Upgrade Plan modal
    const handleUpgrade = () => {
        if (!user) {
            alert('Please log in to upgrade your subscription.');
            navigate('/login');
            return;
        }

        if (subscription === 'Paid') {
            alert('You are already on the Paid plan!');
            return;
        }

        setFullName(user.name || user.displayName || '');
        setShowModal(true);
    };

    // Validate payment details and upgrade subscription
    const handlePayment = async (e) => {
        e.preventDefault();

        if (!user) {
            alert('Please log in before upgrading.');
            setShowModal(false);
            navigate('/login');
            return;
        }

        if (upgrading) return;

        if (subscription === 'Paid') {
            alert('You are already on the Paid plan!');
            setShowModal(false);
            return;
        }

        // Validate full name
        if (!fullName.trim()) {
            alert('Please enter your full name.');
            return;
        }

        // Validate card number
        const cleanCardNumber = cardNumber.replace(/\s/g, '');

        if (!/^\d{16}$/.test(cleanCardNumber)) {
            alert('Enter a 16-digit test card number.');
            return;
        }

        // Validate expiry date format
        if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {
            alert('Enter expiry in MM/YY format.');
            return;
        }

        // Check whether card has expired
        const [month, year] = expiry.split('/');

        const expiryDate = new Date(
            2000 + Number(year),
            Number(month),
            0,
            23,
            59,
            59,
            999
        );

        if (expiryDate < new Date()) {
            alert('The card expiry date has passed.');
            return;
        }

        // Validate CVV
        if (!/^\d{3,4}$/.test(cvv)) {
            alert('CVV must contain 3 or 4 digits.');
            return;
        }

        setUpgrading(true);

        try {
            const token = localStorage.getItem('token');

            // Send upgrade request to backend
            const response = await fetch(
                'http://localhost:5000/subscription/upgrade',
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        fullName: fullName.trim(),
                        cardNumber: cleanCardNumber,
                        expiry,
                        cvv
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Unable to upgrade your plan.'
                );
            }

            // Update subscription in React state
            setSubscription(data.subscription);

            // Update the logged-in user's context
            if (setUser) {
                setUser({
                    ...user,
                    name: fullName.trim(),
                    displayName: fullName.trim(),
                    subscription: data.subscription
                });
            }

            setShowModal(false);

            // Clear payment form fields
            setCardNumber('');
            setExpiry('');
            setCvv('');

            alert(data.message || 'Your plan is now Paid!');

        } catch (error) {
            console.error('Subscription update failed:', error);
            alert(error.message);

        } finally {
            setUpgrading(false);
        }
    };

    if (loading) {
        return (
            <p className="pricing-loading">
                Loading subscription plans...
            </p>
        );
    }

    return (
        <main className="pricing-page">

            <h1>Choose Your Plan</h1>

            <p className="pricing-subtitle">
                Find the right plan for your DEV@Deakin experience.
            </p>

            <div className="pricing-container">

                {/* Free Plan */}
                <section className="pricing-card">

                    <h2>Free</h2>

                    <p className="price">
                        $0 <span>/ month</span>
                    </p>

                    <ul>
                        <li>Read community posts</li>
                        <li>Create community posts</li>
                        <li>Standard image uploads</li>
                        <li>Join community discussions</li>
                    </ul>

                    <button
                        type="button"
                        disabled={Boolean(user) && subscription === 'Free'}
                        onClick={() => {
                            if (!user) {
                                navigate('/signup');
                            }
                        }}
                    >
                        {!user
                            ? 'Get Started'
                            : subscription === 'Free'
                                ? 'Current Plan'
                                : 'Free Plan'}
                    </button>

                </section>

                {/* Paid Plan */}
                <section className="pricing-card paid-card">

                    <span className="popular-label">PREMIUM</span>

                    <h2>Paid</h2>

                    <p className="price">
                        $9.99 <span>/ month</span>
                    </p>

                    <ul>
                        <li>Everything in Free</li>
                        <li>Higher monthly post limit</li>
                        <li>Increased image upload limit</li>
                        <li>Premium community features</li>
                        <li>Paid member badge</li>
                    </ul>

                    <button
                        type="button"
                        onClick={handleUpgrade}
                        disabled={subscription === 'Paid'}
                    >
                        {subscription === 'Paid'
                            ? 'Current Plan'
                            : 'Upgrade Plan'}
                    </button>

                </section>

            </div>

            {/* Upgrade Plan Modal */}
            {showModal && (
                <div
                    className="modal-overlay"
                    onMouseDown={(e) => {
                        if (
                            e.target === e.currentTarget &&
                            !upgrading
                        ) {
                            setShowModal(false);
                        }
                    }}
                >

                    <div
                        className="upgrade-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="upgrade-title"
                    >

                        <button
                            type="button"
                            className="modal-close"
                            onClick={() => setShowModal(false)}
                            disabled={upgrading}
                            aria-label="Close modal"
                        >
                            &times;
                        </button>

                        <h2 id="upgrade-title">
                            Upgrade to Paid
                        </h2>

                        <p>
                            Enter demonstration details to upgrade your plan.
                            No payment will be processed.
                        </p>

                        <form onSubmit={handlePayment}>

                            <label htmlFor="fullName">
                                Full Name
                            </label>

                            <input
                                id="fullName"
                                type="text"
                                autoComplete="name"
                                value={fullName}
                                onChange={(e) =>
                                    setFullName(e.target.value)
                                }
                                required
                            />

                            <label htmlFor="cardNumber">
                                Test Card Number
                            </label>

                            <input
                                id="cardNumber"
                                type="text"
                                inputMode="numeric"
                                autoComplete="off"
                                placeholder="4242 4242 4242 4242"
                                value={cardNumber}
                                onChange={(e) => {
                                    const value = e.target.value
                                        .replace(/\D/g, '')
                                        .slice(0, 16);

                                    setCardNumber(
                                        value.replace(
                                            /(\d{4})(?=\d)/g,
                                            '$1 '
                                        )
                                    );
                                }}
                                maxLength={19}
                                required
                            />

                            <label htmlFor="expiry">
                                Expiry Date (MM/YY)
                            </label>

                            <input
                                id="expiry"
                                type="text"
                                autoComplete="off"
                                placeholder="MM/YY"
                                value={expiry}
                                onChange={(e) => {
                                    let value = e.target.value
                                        .replace(/\D/g, '')
                                        .slice(0, 4);

                                    if (value.length > 2) {
                                        value =
                                            value.slice(0, 2) +
                                            '/' +
                                            value.slice(2);
                                    }

                                    setExpiry(value);
                                }}
                                maxLength={5}
                                required
                            />

                            <label htmlFor="cvv">
                                Test CVV
                            </label>

                            <input
                                id="cvv"
                                type="password"
                                inputMode="numeric"
                                autoComplete="off"
                                placeholder="123"
                                value={cvv}
                                onChange={(e) =>
                                    setCvv(
                                        e.target.value
                                            .replace(/\D/g, '')
                                            .slice(0, 4)
                                    )
                                }
                                maxLength={4}
                                required
                            />

                            <button
                                type="submit"
                                disabled={upgrading}
                            >
                                {upgrading
                                    ? 'Upgrading...'
                                    : 'Confirm Upgrade'}
                            </button>

                            <button
                                type="button"
                                className="cancel-button"
                                onClick={() => setShowModal(false)}
                                disabled={upgrading}
                            >
                                Cancel
                            </button>

                        </form>

                    </div>
                </div>
            )}

        </main>
    );
}

export default Pricing;