<p align="center">
  <img src="docs/assets/logo-animated.svg" width="220" alt="Peeparr logo" />
</p>

<h1 align="center">Peeparr</h1>

<p align="center">
<b>Discover, request and watch your adult library, on every screen.</b><br />
A self-hosted hub for Stash and Whisparr.
</p>

<p align="center">

[![Latest release](https://img.shields.io/github/v/release/John-Butler3/Peeparr?display_name=tag&sort=semver&style=for-the-badge)](https://github.com/John-Butler3/Peeparr/releases/latest)
[![CI](https://img.shields.io/github/actions/workflow/status/John-Butler3/Peeparr/ci.yml?branch=main&label=CI&style=for-the-badge)](https://github.com/John-Butler3/Peeparr/actions/workflows/ci.yml)
[![License](https://img.shields.io/github/license/John-Butler3/Peeparr?&style=for-the-badge)](LICENSE)

</p>

<p align="center">
  <img src="docs/assets/peeparr-ad.gif" alt="Peeparr on a laptop and phones: search, request, follow the download, and watch" width="100%" />
  <br /><a href="docs/assets/peeparr-ad.mp4">▶ Watch it with sound</a>
</p>

Peeparr is Overseerr for [Stash](https://github.com/stashapp/stash) and
[Whisparr](https://github.com/Whisparr/Whisparr), with a player built in. Find
scenes in StashDB, FansDB or ThePornDB, request them in one tap, follow each
download into your library, and watch, on a desktop or a phone. It runs on your
own server; nothing goes to a cloud service.

## Features

- **Discover:** browse and search the catalog, with popular, latest and favourites.
- **Request:** one tap sends a scene to Whisparr; monitor performers to get their new scenes automatically.
- **Follow:** every request from requested to in your library, with the live download queue.
- **Upcoming:** a calendar of new releases from your requests and favourites.
- **Watch:** your Stash library with previews, resume on any device, miniplayer, picture-in-picture and AirPlay.
- **Phones first:** add it to your home screen and it works like an app, with a discreet mode.

<p align="center">
  <img src="docs/screenshots/home.png" width="49%" alt="Peeparr home screen" />
  <img src="docs/screenshots/scene.png" width="49%" alt="A scene page with the player" />
</p>
<p align="center">
  <img src="docs/screenshots/phone-home.png" width="24%" alt="Peeparr on a phone: home" />
  <img src="docs/screenshots/phone-scene.png" width="24%" alt="Peeparr on a phone: watching a scene" />
  <img src="docs/screenshots/phone-scene-docked.png" width="24%" alt="Peeparr on a phone: the miniplayer" />
  <img src="docs/screenshots/phone-search.png" width="24%" alt="Peeparr on a phone: search" />
</p>

## Install

You need Stash, Whisparr (Eros, or v2 with ThePornDB) and a StashDB, FansDB or ThePornDB account.

**Proxmox VE** (in the Proxmox shell):

```bash
bash -c "$(curl -fsSL https://raw.githubusercontent.com/John-Butler3/Peeparr/main/infrastructure/proxmox/community-scripts/ct/peeparr.sh)"
```

**Docker** (Debian/Ubuntu, as root):

```bash
curl -fsSL https://raw.githubusercontent.com/John-Butler3/Peeparr/main/scripts/install.sh | bash
```

Then open `http://<host>:3000`, create the admin account, and setup walks you through the rest.

To update, run `update` in the Proxmox container or `peeparr-update` with Docker. [Back up](docs/DEPLOYMENT.md#backups)
first. [Deployment](docs/DEPLOYMENT.md) covers reverse proxies, Whisparr v2 and every other option.

## More

[Common questions](docs/FAQ.md) · [Deployment](docs/DEPLOYMENT.md) · [Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md)

Built on [Stasharr Portal](https://github.com/enymawse/stasharr-portal) by [enymawse](https://github.com/enymawse). Licensed under [GPL-3.0](LICENSE).
