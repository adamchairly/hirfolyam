# hírfolyam

hírfolyam is a Hungarian news aggregator that currently collects the RSS feeds of 97 news sources in one place, organized into categories, with AI-based summaries.

![hírfolyam desktop and mobile view](docs/hirfolyam-preview.png)

## Features

- **Latest news**: the newest articles from every source in a single feed with infinite scrolling. A button shows how many new articles arrived since the list was loaded, and the articles already opened are dimmed.
- **Categories**: news filterable by politics, economy, world, domestic, culture, science, sport, celebrity and lifestyle.
- **Hot topics**: stories covered by multiple sources are briefly summarized by AI, with the sources indicated.
- **Daily recaps**: besides the last hour hot topics, a recap of today and yesterday is available.
- **Search**: free-text search across articles and categories. Searching without accents finds the accented words too ("orban" finds "Orbán"), while typed accents are kept ("orbán" does not find "elsősorban").
- **Customization**: choose which topics and news sources are shown.
- **Bookmark articles**: bookmark articles to read later.
- **List and grid views**: switchable layout for articles.
- **Weather and exchange rates**: current Budapest weather, EUR and USD rates.
- **RSS feed**: public feed available at /api/rss containing the latest articles from all the sources.

## License

[MIT](LICENSE)
