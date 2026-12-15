export default function PageHeader({ title, description, action, children }) {
  return <div className="page-heading">
    <div><h2>{title}</h2>{description && <p>{description}</p>}</div>
    <div className="page-heading-actions">{children}{action}</div>
  </div>
}
