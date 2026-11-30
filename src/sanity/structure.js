export const structure = (S) =>
  S.list()
    .title('Indigo Magazine')
    .items([
      S.listItem()
        .title('Submissions Queue')
        .child(
          S.documentList()
            .title('Submissions Queue')
            .filter('_type == "article" && status == "submitted"')
            .defaultOrdering([{ field: 'date', direction: 'desc' }]),
        ),
      S.listItem()
        .title('In Review / Needs Changes')
        .child(
          S.documentList()
            .title('In Review / Needs Changes')
            .filter('_type == "article" && status in ["in_review", "needs_changes"]')
            .defaultOrdering([{ field: 'date', direction: 'desc' }]),
        ),
      S.listItem()
        .title('Approved Articles')
        .child(
          S.documentList()
            .title('Approved Articles')
            .filter('_type == "article" && status == "approved"')
            .defaultOrdering([{ field: 'date', direction: 'desc' }]),
        ),
      S.divider(),
      S.listItem()
        .title('All Articles')
        .child(
          S.documentTypeList('article')
            .title('All Articles')
            .defaultOrdering([{ field: 'date', direction: 'desc' }]),
        ),
    ]);
