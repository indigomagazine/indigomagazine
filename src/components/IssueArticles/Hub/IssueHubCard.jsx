import '../../Articles/Hub/HubCard.css';
import './IssueHubCard.css';

// Same card as the articles hub, with a larger title on the left and the semester on the right.
export function IssueHubCard({ issue }) {
    return (
        <div className="hub-card-container issue-hub-card group">
            <div className="hub-card-image-wrapper">
                <img
                    src={issue.coverImage}
                    alt={issue.title}
                    className="hub-card-image"
                />
            </div>

            <div className="hub-card-content">
                <div className="hub-card-metadata">
                    <h2 className="hub-card-title">{issue.title}</h2>
                    <span className="hub-card-author">{issue.date}</span>
                </div>
            </div>
        </div>
    );
}
