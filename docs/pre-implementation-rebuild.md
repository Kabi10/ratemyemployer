# Pre-implementation note: rebuild, December 2026

**Search results.** The old app had about 200 source files, 53 scripts, and copies of old builds in `deploy/` and `dist/`.

**Existing functionality.** Type checks and 85 tests passed, but the main job did not work:

- Company pages never showed reviews.
- Sending a review wrote to a column that does not exist.
- The server could not see that a moderator was signed in.
- Users could approve their own reviews.
- Several pages used deleted tables.

**Could it be enhanced instead?** The sign-in, review and company code all needed replacing, and most of the rest was unused. Company data, the database history and the website address are kept.

**Approach.** Keep the database and add one migration. Replace the app with only the pages people need. Add official government penalties instead of copying other sites' reviews.

**Approval.** The owner asked for the site to work and for outside content. They have not yet reviewed this approach. The pull request is where they can.

## Second migration, found while setting up the hosted database

**Existing functionality.** The first migration adds three made-up companies, and `get_location_statistics` shows anyone averages that include unapproved reviews. No page uses either.

**Approach.** Old migrations stay as they are, so a new one, `20261231000001_remove_samples.sql`, removes both.

## Glass design and both walls, brought back

**Search results.** The old site had a glass look, `/fame` and `/shame`. The rebuild turned the walls into sorted company lists.

**Approach.** Keep the working pages and change their shared styles. Add both walls as pages that read existing data, so the database does not change. Link to other review sites instead of copying from them.

**Approval.** The owner chose to bring back the look and both walls.

## BC first

**Search results.** The import script, the database and the records page already handle the BC list. The walls read only the federal list.

**Approach.** Show BC fines first on the home page and the Wall of Shame, then the rest of Canada. Add a province filter to the records page. The database does not change.

**Approval.** The owner asked to start with BC and to include its list.

## Street addresses in the federal list

**Search results.** `townFromFederalAddress` took "PO", "RR" and "NW" for provinces, and kept the street when it shared a line with the town. About a dozen entries showed one.

**Approach.** Accept only real province codes, drop the street, and import the list again.
