# 🧩 Component Reference - Quick Lookup

## Common Components (`src/components/common/index.jsx`)

### 1. Header
```jsx
<Header title="Page Title" subtitle="Optional subtitle" />
<Header title="Title">
  <button className="btn btn-primary">Action Button</button>
</Header>
```

### 2. PageWrapper
```jsx
<PageWrapper className="extra-class">
  {/* Your page content */}
</PageWrapper>
```

### 3. Section
```jsx
<Section title="Section Title">
  {/* Content inside section */}
</Section>

<Section id="features">
  {/* Content with ID for anchor links */}
</Section>
```

### 4. Card
```jsx
{/* Basic card */}
<Card title="Title">Content</Card>

{/* Card with subtitle */}
<Card title="Title" subtitle="Subtitle">Content</Card>

{/* Card with footer actions */}
<Card 
  title="Confirm"
  footer={<button className="btn btn-primary">Confirm</button>}
>
  Content
</Card>

{/* Card with variant */}
<Card variant="success">Success card</Card>
<Card variant="danger">Danger card</Card>
<Card variant="warning">Warning card</Card>
<Card variant="info">Info card</Card>

{/* Card with custom styles */}
<Card 
  className="custom-class"
  style={{ textAlign: 'center' }}
  onClick={() => navigate('/path')}
>
  Clickable card
</Card>
```

### 5. Badge
```jsx
<Badge variant="primary">Primary</Badge>
<Badge variant="success">Approved</Badge>
<Badge variant="danger">Rejected</Badge>
<Badge variant="warning">Pending</Badge>
<Badge variant="pending">Waiting</Badge>
<Badge variant="approved">Accepted</Badge>
<Badge variant="secondary">Secondary</Badge>
```

### 6. Alert
```jsx
{/* Basic alert */}
<Alert 
  title="Success!"
  message="Operation completed"
  variant="success"
/>

{/* Dismissible alert */}
<Alert 
  title="Info"
  message="This is informational"
  variant="info"
  dismissible={true}
  onDismiss={() => setShowAlert(false)}
/>

{/* With icon */}
<Alert 
  variant="error"
  title="Error"
  message="Something went wrong"
  icon="✗"
/>

{/* Variants: success, error, warning, info */}
```

### 7. LoadingSpinner
```jsx
{/* Default size (md) */}
<LoadingSpinner />

{/* With text */}
<LoadingSpinner text="Loading data..." />

{/* Different sizes */}
<LoadingSpinner size="sm" />
<LoadingSpinner size="md" />
<LoadingSpinner size="lg" />
```

### 8. EmptyState
```jsx
<EmptyState 
  icon="📭"
  title="No Data"
  message="There is nothing to display"
/>

{/* With action button */}
<EmptyState
  icon="🔍"
  title="Not Found"
  message="Try searching again"
  action={<button className="btn btn-primary">Search Again</button>}
/>
```

---

## Shared Components (`src/components/shared/index.jsx`)

### 1. Navbar
```jsx
<Navbar 
  user={user}
  onLogout={handleLogout}
  links={[
    { label: 'Home', href: '/' },
    { label: 'Features', href: '#features' },
    { label: 'Contact', href: '#contact' }
  ]}
/>
```

### 2. Footer
```jsx
<Footer />
```

### 3. FormGroup
```jsx
{/* Basic form group */}
<FormGroup label="Email Address">
  <input type="email" placeholder="you@example.com" />
</FormGroup>

{/* Required field */}
<FormGroup label="Name" required={true}>
  <input type="text" />
</FormGroup>

{/* With error */}
<FormGroup 
  label="Password" 
  error="Password must be at least 6 characters"
>
  <input type="password" />
</FormGroup>

{/* Textarea */}
<FormGroup label="Message">
  <textarea placeholder="Your message here"></textarea>
</FormGroup>
```

### 4. Modal
```jsx
{/* Controlled modal */}
const [isOpen, setIsOpen] = useState(false);

<Modal 
  isOpen={isOpen}
  title="Delete Confirmation"
  onClose={() => setIsOpen(false)}
>
  <p>Are you sure you want to delete?</p>
</Modal>

{/* Modal with footer */}
<Modal
  isOpen={isOpen}
  title="Confirm Action"
  onClose={() => setIsOpen(false)}
  footer={
    <>
      <button onClick={() => setIsOpen(false)} className="btn btn-outline">
        Cancel
      </button>
      <button className="btn btn-danger">
        Delete
      </button>
    </>
  }
  size="md"  {/* sm, md, lg */}
>
  <p>Confirm this action</p>
</Modal>
```

### 5. Tabs
```jsx
<Tabs 
  defaultTab={0}
  tabs={[
    { 
      label: 'Tab 1', 
      content: <div>Content for tab 1</div> 
    },
    { 
      label: 'Tab 2', 
      content: <div>Content for tab 2</div> 
    },
    { 
      label: 'Tab 3', 
      content: <div>Content for tab 3</div> 
    }
  ]}
/>
```

---

## Button Styles

### Variants
```jsx
<button className="btn btn-primary">Primary</button>
<button className="btn btn-secondary">Secondary</button>
<button className="btn btn-outline">Outline</button>
<button className="btn btn-danger">Danger</button>
<button className="btn btn-success">Success</button>
<button className="btn btn-ghost">Ghost</button>
```

### Sizes
```jsx
<button className="btn btn-sm btn-primary">Small</button>
<button className="btn btn-primary">Regular</button>
<button className="btn btn-lg btn-primary">Large</button>
```

### States
```jsx
<button className="btn btn-primary">Normal</button>
<button className="btn btn-primary" disabled>Disabled</button>
<button className="btn btn-primary btn-block">Full Width</button>
```

### With Icons
```jsx
<button className="btn btn-primary">
  ✓ Save Changes
</button>

<button className="btn btn-primary">
  🔄 Sync Data
</button>
```

---

## Layout Classes

### Flex Container
```jsx
<div className="flex">                 {/* display: flex */}
<div className="flex gap-lg">          {/* with gap */}
<div className="flex-col">             {/* column direction */}
<div className="flex-between">         {/* space-between */}
<div className="flex-center">          {/* center all */}
<div className="flex items-center">    {/* align center */}
<div className="flex justify-center">  {/* justify center */}
```

### Grid Container
```jsx
<div className="grid">                {/* basic grid */}
<div className="grid grid-2">         {/* 2 columns */}
<div className="grid grid-3">         {/* 3 columns */}
<div className="grid grid-4">         {/* 4 columns */}
<div className="grid gap-lg">         {/* with gap */}
```

### Spacing
```jsx
{/* Margin Top */}
<div className="mt-xs">
<div className="mt-sm">
<div className="mt-md">
<div className="mt-lg">
<div className="mt-xl">

{/* Margin Bottom */}
<div className="mb-xs">
<div className="mb-sm">
<div className="mb-md">
<div className="mb-lg">
<div className="mb-xl">

{/* Padding */}
<div className="p-xs">
<div className="p-sm">
<div className="p-md">
<div className="p-lg">
<div className="p-xl">

{/* Gap (for flex/grid) */}
<div className="flex gap-xs">
<div className="flex gap-sm">
<div className="flex gap-md">
<div className="flex gap-lg">
<div className="flex gap-xl">
```

---

## Input Elements

### Text Input
```jsx
<input type="text" placeholder="Enter text" />
<input type="text" className="error" />  /* Red border */
```

### Email Input
```jsx
<input type="email" placeholder="you@example.com" />
```

### Password Input
```jsx
<input type="password" placeholder="••••••••" />
```

### Select Dropdown
```jsx
<select>
  <option>Choose option</option>
  <option>Option 1</option>
  <option>Option 2</option>
</select>
```

### Textarea
```jsx
<textarea placeholder="Enter message..."></textarea>
```

### With FormGroup
```jsx
<FormGroup label="Email" error={emailError} required>
  <input type="email" />
</FormGroup>
```

---

## Colors & Variants

### Text Colors
```jsx
<p style={{ color: 'var(--gray-900)' }}>Dark text</p>
<p style={{ color: 'var(--gray-600)' }}>Light text</p>
<p style={{ color: 'var(--primary-600)' }}>Primary text</p>
<p style={{ color: 'var(--accent-success)' }}>Green text</p>
```

### Background Colors
```jsx
<div style={{ background: 'var(--gray-50)' }}>Light bg</div>
<div style={{ background: 'var(--primary-100)' }}>Light blue</div>
<div style={{ background: 'var(--secondary-100)' }}>Light purple</div>
```

### Gradients
```jsx
<div style={{ 
  background: 'linear-gradient(135deg, var(--primary-600) 0%, var(--secondary-600) 100%)'
}}>
  Gradient background
</div>
```

---

## Status Indicators

### Badges for Status
```jsx
<Badge variant="pending">Pending</Badge>
<Badge variant="approved">Approved</Badge>
<Badge variant="rejected">Rejected</Badge>
<Badge variant="success">Active</Badge>
<Badge variant="warning">Inactive</Badge>
```

### Colored Text
```jsx
<span style={{ color: 'var(--accent-success)' }}>✓ Completed</span>
<span style={{ color: 'var(--accent-danger)' }}>✗ Failed</span>
<span style={{ color: 'var(--accent-warning)' }}>⚠ Warning</span>
```

---

## Common Patterns

### Page with Header
```jsx
<PageWrapper>
  <Header title="My Page" subtitle="Description" />
  {/* Content */}
</PageWrapper>
```

### Card Grid
```jsx
<div className="grid grid-3 gap-lg">
  {items.map(item => (
    <Card key={item.id} title={item.name}>
      {item.description}
    </Card>
  ))}
</div>
```

### Form
```jsx
<Card title="User Form">
  <FormGroup label="Name" required>
    <input type="text" />
  </FormGroup>
  <FormGroup label="Email" required>
    <input type="email" />
  </FormGroup>
  <div className="flex gap-md" style={{ justifyContent: 'flex-end' }}>
    <button className="btn btn-outline">Cancel</button>
    <button className="btn btn-primary">Save</button>
  </div>
</Card>
```

### List with Actions
```jsx
<Card title="Items">
  {items.map(item => (
    <div key={item.id} className="flex-between mb-md p-md" style={{ borderBottom: '1px solid var(--gray-100)' }}>
      <div>
        <h4>{item.title}</h4>
        <p style={{ marginBottom: 0 }}>{item.description}</p>
      </div>
      <div className="flex gap-sm">
        <button className="btn btn-sm btn-outline">Edit</button>
        <button className="btn btn-sm btn-danger">Delete</button>
      </div>
    </div>
  ))}
</Card>
```

---

## Tips & Tricks

✅ **Use `className`** for utilities
```jsx
<div className="flex gap-lg items-center">
```

✅ **Use `style`** for dynamic/custom values
```jsx
<div style={{ color: 'var(--primary-600)', marginBottom: 'var(--spacing-lg)' }}>
```

✅ **Combine utilities**
```jsx
<div className="grid grid-3 gap-lg mb-xl">
```

✅ **Reuse components**
```jsx
{alerts.map(alert => <Alert key={alert.id} {...alert} />)}
```

❌ **Don't hardcode colors**
```jsx
{/* Bad */}
<div style={{ color: '#0086c9' }}>

{/* Good */}
<div style={{ color: 'var(--primary-600)' }}>
```

❌ **Don't create custom CSS**
```jsx
{/* Bad - create custom.css */}

{/* Good - use existing utilities */}
<div className="flex gap-lg">
```

---

**Print this guide for easy reference!** 📖
