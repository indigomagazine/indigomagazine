import { IssueHubCard } from './IssueHubCard';
import Taskbar from '../../Home/Taskbar';
import issuesSvg from '../../../assets/logos/Issues.svg';
import '../../Articles/Hub/ArticlesHub.css';

export const IssuesHub = ({ issues }) => {
    return (
        <div className="articles-page-wrapper">
            <Taskbar darkIcons={true} />

            <div className="articles-hub-container max-w-7xl mx-auto p-8 pt-32 relative z-10">
                <header className="mb-24 flex flex-col items-center justify-center text-center space-y-6 articles-hub-header">
                    <img
                        src={issuesSvg}
                        alt="Issues"
                        className="h-10 md:h-14 w-auto svg-black"
                    />

                    <hr className="hub-separator" />
                </header>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-20">
                    {issues.map((issue) => (
                        <a
                            key={issue.id}
                            href={issue.path}
                            className="no-underline text-inherit group block h-full"
                        >
                            <IssueHubCard issue={issue} />
                        </a>
                    ))}
                </div>
            </div>
        </div>
    );
};
