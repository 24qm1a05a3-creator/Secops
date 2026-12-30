import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Minus, ShieldCheck, ShoppingCart } from 'lucide-react';
import { withBase } from './paths.js';

const VERIFICATION_CODE = '122008';
const PROMO_CODES = {
  BLACKOPS10: 0.1,
  STUDENT20: 0.2,
};

function readOrder(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null');
  } catch {
    return null;
  }
}

function generateOrderId() {
  return 'BO-' + Math.random().toString(36).slice(2, 8).toUpperCase();
}

export default function PayPalTestCheckout({ cart, remove, complete, initialStep = 'details', onBack, onSubmit }) {
  const [step, setStep] = useState(initialStep);
  const [paypalId, setPaypalId] = useState('');
  const [email, setEmail] = useState('');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [promoMessage, setPromoMessage] = useState({ text: '', isError: false });
  const [verificationCode, setVerificationCode] = useState('');
  const [codeError, setCodeError] = useState('');
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [paymentReceived, setPaymentReceived] = useState(false);
  const [popupBlockedUrl, setPopupBlockedUrl] = useState('');
  const timersRef = useRef([]);

  const subtotal = cart.reduce((sum, item) => sum + item.amount, 0);
  const discountRate = PROMO_CODES[appliedPromo] || 0;
  const discount = Math.round(subtotal * discountRate);
  const total = Math.max(0, subtotal - discount);

  useEffect(() => () => {
    timersRef.current.forEach(clearTimeout);
  }, []);

  const scheduleTimer = (fn, delay) => {
    const id = setTimeout(fn, delay);
    timersRef.current.push(id);
  };

  const applyPromo = event => {
    event.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    if (PROMO_CODES[code]) {
      setAppliedPromo(code);
      setPromoMessage({ text: `${code} applied (${Math.round(PROMO_CODES[code] * 100)}% off).`, isError: false });
      return;
    }
    setPromoMessage({ text: 'Invalid promo code. Try BLACKOPS10.', isError: true });
  };

  const removePromo = () => {
    setAppliedPromo('');
    setPromoInput('');
    setPromoMessage({ text: '', isError: false });
  };

  const handleDetailsSubmit = event => {
    event.preventDefault();
    if (!cart.length || isRedirecting) return;
    setPopupBlockedUrl('');
    setIsRedirecting(true);

    const pendingOrder = {
      orderId: generateOrderId(),
      paypalId: paypalId.trim(),
      email: email.trim(),
      items: cart.map(item => item.name),
      subtotal,
      discount,
      promoCode: appliedPromo || null,
      total,
    };
    try {
      localStorage.setItem('blackops_pending_order', JSON.stringify(pendingOrder));
    } catch {
      // Ignore storage write errors
    }

    scheduleTimer(() => {
      const nextUrl = withBase('/certifications?checkout=1&step=paypal-check');
      const opened = window.open(nextUrl, '_blank');
      setIsRedirecting(false);
      if (!opened) setPopupBlockedUrl(nextUrl);
    }, 4000);
  };

  const openCodeTab = () => {
    window.open(withBase('/certifications?checkout=1&step=code'), '_blank');
  };

  const verifyCode = event => {
    event.preventDefault();
    if (verificationCode.length !== 6 || isVerifying) return;
    setCodeError('');
    setIsVerifying(true);
    scheduleTimer(() => {
      setIsVerifying(false);
      if (verificationCode === VERIFICATION_CODE) {
        const pending = readOrder('blackops_pending_order');
        const completedOrder = pending || {
          orderId: generateOrderId(),
          items: cart.map(item => item.name),
          subtotal,
          discount,
          promoCode: appliedPromo || null,
          total,
        };
        try {
          localStorage.setItem('blackops_last_order', JSON.stringify(completedOrder));
          localStorage.removeItem('blackops_pending_order');
          localStorage.setItem('blackops_cart', '[]');
          localStorage.setItem('blackops_payment_complete', String(Date.now()));
        } catch {
          // Ignore storage errors
        }
        setPaymentReceived(true);
        scheduleTimer(() => {
          onSubmit();
          window.location.href = withBase('/certifications?checkout=1&complete=1');
        }, 1500);
        return;
      }
      setCodeError('That code is not correct. Try again.');
    }, 4000);
  };

  const lastOrder = readOrder('blackops_last_order');

  if (complete) {
    return <div className="academy-page">
      <header className="academy-header"><a className="brand" href={withBase('/')}><span className="mark">B</span><span>BLACK<span>OPS</span></span></a></header>
      <main className="checkout complete">
        <ShieldCheck size={46}/>
        <div className="section-label">[ PAYMENT RECEIVED ]</div>
        <h1>Payment<br/><em>received.</em></h1>
        <p>
          {lastOrder?.email
            ? <>We have received your payment and we will send the exam details to <b>{lastOrder.email}</b> within 24 hours.</>
            : 'We have received your payment and we will send you the exam details via email within 24 hours.'}
        </p>
        {lastOrder && (
          <div className="receipt-box">
            <div className="receipt-row"><span>ORDER ID</span><strong>{lastOrder.orderId}</strong></div>
            {lastOrder.email && <div className="receipt-row"><span>EMAIL</span><strong>{lastOrder.email}</strong></div>}
            {lastOrder.items?.length > 0 && <div className="receipt-row"><span>ITEMS</span><strong>{lastOrder.items.join(', ')}</strong></div>}
            {typeof lastOrder.total === 'number' && <div className="receipt-row"><span>TOTAL PAID</span><strong>${lastOrder.total.toLocaleString('en-US')}</strong></div>}
          </div>
        )}
        <button className="primary" onClick={onBack}>Return to certifications <ArrowUpRight size={17}/></button>
      </main>
    </div>;
  }

  if (paymentReceived) {
    return <main className="payment-processing paypal-verification" aria-labelledby="payment-title">
      <ShieldCheck size={46}/>
      <div className="section-label">[ PAYMENT RECEIVED ]</div>
      <h2 id="payment-title">Payment<br/><em>received.</em></h2>
      <p>
        {lastOrder?.email
          ? `We have received your payment and we will send the exam details to ${lastOrder.email} within 24 hours. Redirecting...`
          : 'We have received your payment and we will send you the exam details via email within 24 hours. Redirecting...'}
      </p>
    </main>;
  }

  if (step === 'paypal-check') {
    return <main className="payment-processing paypal-verification" aria-labelledby="payment-title">
      <div className="loader" aria-hidden="true"/>
      <div className="section-label">[ PAYMENT STATUS ]</div>
      <h2 id="payment-title">Check PayPal,<br/><em>then continue.</em></h2>
      <p>Complete your payment via PayPal using instant approval via verification code, then continue below.</p>
      <button className="primary demo-continue" type="button" onClick={openCodeTab}>Continue to code check <ArrowUpRight size={17}/></button>
      <button className="verification-cancel" type="button" onClick={() => { window.history.replaceState(null, '', withBase('/certifications?checkout=1')); setStep('details'); }}>Back to checkout</button>
    </main>;
  }

  if (step === 'code') {
    return <main className="payment-processing paypal-verification" aria-labelledby="payment-title">
      {isVerifying && <div className="loader" aria-hidden="true"/>}
      <div className="section-label">[ CODE CHECK ]</div>
      <h2 id="payment-title">{isVerifying ? <>Verifying<br/><em>payment.</em></> : <>Enter the<br/><em>code.</em></>}</h2>
      <p>{isVerifying ? 'Please wait while we verify your payment code...' : 'Enter your payment verification code.'}</p>
      {!isVerifying && <form className="verification-form" onSubmit={verifyCode}>
        <label htmlFor="paypal-code">Six-digit code</label>
        <input id="paypal-code" autoFocus autoComplete="one-time-code" inputMode="numeric" maxLength={6} value={verificationCode} onChange={event => { setVerificationCode(event.target.value.replace(/\D/g, '').slice(0, 6)); setCodeError(''); }} placeholder="••••••"/>
        {codeError && <span className="field-error" role="alert">{codeError}</span>}
        <button className="primary" type="submit" disabled={verificationCode.length !== 6}>Continue</button>
      </form>}
      {!isVerifying && <button className="verification-cancel" type="button" onClick={() => { window.history.replaceState(null, '', withBase('/certifications?checkout=1')); setStep('details'); }}>Cancel and return to checkout</button>}
    </main>;
  }

  return <div className="academy-page">
    <header className="academy-header">
      <a className="brand" href={withBase('/')}><span className="mark">B</span><span>BLACK<span>OPS</span></span></a>
      <div className="checkout-secure"><ShieldCheck size={15}/> CHECKOUT</div>
    </header>
    <main className="checkout">
      <button className="back" onClick={onBack}><ArrowLeft size={16}/> BACK TO CATALOG</button>
      <div className="checkout-grid">
        <section>
          <div className="section-label">[ PAYPAL CHECKOUT ]</div>
          <h1>Complete your<br/><em>order.</em></h1>
          <p className="checkout-copy">PayPal is the only payment method planned for this checkout.</p>
          <form className="demo-payment-form" onSubmit={handleDetailsSubmit}>
            <label htmlFor="paypal-id">PayPal ID<input id="paypal-id" required value={paypalId} onChange={event => setPaypalId(event.target.value)} placeholder="Enter PayPal ID" autoComplete="off"/></label>
            <label htmlFor="paypal-email">Email address<input id="paypal-email" type="email" required value={email} onChange={event => setEmail(event.target.value)} placeholder="you@example.com" autoComplete="off"/></label>
            <button className="primary pay-now" type="submit" disabled={!cart.length || isRedirecting}>
              {isRedirecting ? 'Redirecting to PayPal...' : <>Continue <ArrowUpRight size={17}/></>}
            </button>
            {popupBlockedUrl && <p className="test-notice">New tab was blocked by your browser. <a href={popupBlockedUrl} target="_blank" rel="noreferrer">Open payment verification</a></p>}
          </form>
        </section>
        <aside className="order">
          <div className="order-head"><h3>Order summary</h3><span>{cart.length} ITEMS</span></div>
          {cart.length ? cart.map(item => <div className="order-item" key={item.id}>
            <div><b>{item.name}</b><span>{item.provider}</span></div>
            <strong>${item.amount.toLocaleString('en-US')}</strong>
            <button onClick={() => remove(item.id)} aria-label={`Remove ${item.name}`}><Minus size={14}/></button>
          </div>) : <div className="empty-cart"><ShoppingCart size={24}/><p>Your cart is empty.<br/>Return to the catalog to choose a certification.</p></div>}
          {cart.length > 0 && (
            <form className="promo-form" onSubmit={applyPromo}>
              <label htmlFor="promo-code">Promo code (try BLACKOPS10)</label>
              <div className="promo-row">
                <input id="promo-code" value={promoInput} onChange={event => setPromoInput(event.target.value)} placeholder="BLACKOPS10" autoComplete="off"/>
                <button type="submit">Apply</button>
              </div>
              {promoMessage.text && <p className={`promo-msg ${promoMessage.isError ? 'error' : ''}`}>{promoMessage.text}</p>}
            </form>
          )}
          {discount > 0 && (
            <div className="order-discount">
              <span>DISCOUNT ({appliedPromo}) <button type="button" onClick={removePromo}>Remove</button></span>
              <b>-${discount.toLocaleString('en-US')}</b>
            </div>
          )}
          <div className="order-total"><span>TOTAL</span><b>${total.toLocaleString('en-US')}</b></div>
        </aside>
      </div>
    </main>
  </div>;
}
