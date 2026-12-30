# Changelog

## [1.12.0](https://github.com/John-Butler3/Peeparr/compare/v1.11.0...v1.12.0) (2026-12-29)


### Features

* Favourite scenes, favourites first, and suggestions from them ([3aa727b](https://github.com/John-Butler3/Peeparr/commit/3aa727be45d2e49810cde5c23461b36c68e2b976))
* Suggestions in the banner, smarter suggestions, a livelier shuffle button ([885c742](https://github.com/John-Butler3/Peeparr/commit/885c742c3d75a067bfda665a7b606daee20b1c6d))
* Tour only ever starts once, and iPhone Duo support ([cce4011](https://github.com/John-Butler3/Peeparr/commit/cce40111cf7b8867198e6e3572ef6fb6ad44a5bc))
* **upcoming:** A month back, month tabs and day-to-day navigation ([50e0780](https://github.com/John-Butler3/Peeparr/commit/50e07802f754f3d9568c15e379e34d0ee1e9863d))
* **web:** A fresh pick of "More like your favourites" on each return to Home ([3dc5cca](https://github.com/John-Butler3/Peeparr/commit/3dc5cca381e5487eb53acd1aa05d502ec423f5a2))
* **web:** Download ring on the Acquisition icon, and a tidier Acquisition page ([42a55a0](https://github.com/John-Butler3/Peeparr/commit/42a55a054f3f1dbe4b54c49161df5d8f08a9dc65))
* **web:** First-run walkthrough, with a way to skip it ([b4867e6](https://github.com/John-Butler3/Peeparr/commit/b4867e62d356ea0f74eadccd8dd2ead02f9a310f))
* **web:** Full Whisparr download queue on the Acquisition page ([e857403](https://github.com/John-Butler3/Peeparr/commit/e857403a060af9fc97c6b7edbe6ae986f562873a))
* **web:** Scrolling Home, tidy controls, portrait site cards ([052ec8a](https://github.com/John-Butler3/Peeparr/commit/052ec8a0d4be49e8aa4c84890a9f2181f261793e))


### Bug Fixes

* **api:** Ask TPDB for at most 25 scenes a request ([a1e6735](https://github.com/John-Butler3/Peeparr/commit/a1e6735269f535c32f90f89a3b511eba34ea0029))
* **api:** Keep under TPDB's rate limit, and wait it out properly ([f4d5f63](https://github.com/John-Butler3/Peeparr/commit/f4d5f63e58b57da326d0aea54e3e8a0367d2725d))
* **api:** Type the Whisparr queue entries ([d1b09f1](https://github.com/John-Butler3/Peeparr/commit/d1b09f193e7fefd4029ec44d99705749bda3b3b4))
* Hearts tapped quickly stay put; a Cloudflare block shows TPDB as down ([387eecd](https://github.com/John-Butler3/Peeparr/commit/387eecd278f344a4c052db7857e09cf8ec27ee13))
* **tpdb:** Stop rate limits and health polling marking ThePornDB as failed ([2a594c2](https://github.com/John-Butler3/Peeparr/commit/2a594c2b6e4f507a7caf57037cbaa2e6c8ee6333))
* **web:** Banner scrolls away inside its frame; page colour matches the top bar ([22943b7](https://github.com/John-Butler3/Peeparr/commit/22943b7d5ee894f37af2373c6c78e04359eb7217))
* **web:** Download queue laid out like the rest of the Acquisition page ([caf1821](https://github.com/John-Butler3/Peeparr/commit/caf18218d4086e5e1cc0a572de94ce899cfd5cae))
* **web:** Glass behind the clock only once the top bar has gone ([faa79b4](https://github.com/John-Butler3/Peeparr/commit/faa79b455d38b2e56db45c26389d2729672c784c))
* **web:** Logo sharp again under the iPhone clock ([63d31d4](https://github.com/John-Butler3/Peeparr/commit/63d31d4418cbf93f6610724685cd0fbd0d071de9))
* **web:** Shuffle icon changes every 8 seconds, not every 2.6 ([2927e93](https://github.com/John-Butler3/Peeparr/commit/2927e933b61a60f64a123b64a3fdf054bc260965))

## [1.11.0](https://github.com/John-Butler3/Peeparr/compare/v1.10.0...v1.11.0) (2026-12-09)


### Features

* **api:** sign in with a passkey (Face ID / Touch ID) ([b3784fd](https://github.com/John-Butler3/Peeparr/commit/b3784fd6179886d4a6564ac76f677b49964a82ce))
* Face ID comes up by itself on the login page ([3865e28](https://github.com/John-Butler3/Peeparr/commit/3865e283d7d2b22a407891e305815bb1db07c2d4))
* Home banner shows ten scenes instead of five ([a069c50](https://github.com/John-Butler3/Peeparr/commit/a069c50b0f4d47303dae545158585016c0111090))
* Library pages keep working while TPDB is down -- catalog records stored ([ea914c4](https://github.com/John-Butler3/Peeparr/commit/ea914c40fda6149ce2b6c35b89b04e6363ebf203))
* Lock when closed -- Face ID or the password every time Peeparr is opened ([3640903](https://github.com/John-Butler3/Peeparr/commit/36409038cd223d7e29f4bdaf485fc978c2a7b5f6))
* **web:** a local scene's Up next leads with its performers' other scenes, and keeps its Stash chapters ([fe1372d](https://github.com/John-Butler3/Peeparr/commit/fe1372dea9d6163c2dc5fee309491331f6028cee))
* **web:** Home banner is a carousel on wide screens ([19e8206](https://github.com/John-Butler3/Peeparr/commit/19e8206fc4b1bfac500366dfad98cd6a45f56ae1))
* **web:** Home-screen app runs up under the camera island, behind glass ([c13b933](https://github.com/John-Butler3/Peeparr/commit/c13b933458b32294df22ceae4ab319ea4aa64c87))
* **web:** Photo viewer runs full screen, with glass under the island ([e27398c](https://github.com/John-Butler3/Peeparr/commit/e27398c907978b180f69b460ebbc3086d97780cf))
* **web:** Sign in with Face ID, and passkeys in Settings &gt; Account ([01f5af2](https://github.com/John-Butler3/Peeparr/commit/01f5af26ec53275169a520b51467cb147731fc03))
* **web:** Turning a phone sideways plays the scene full screen ([0f11411](https://github.com/John-Butler3/Peeparr/commit/0f1141176fb4930f7925f32111fc8100303e4d4b))
* **web:** Turning the phone sideways opens the system's full-screen player ([fa7fc70](https://github.com/John-Butler3/Peeparr/commit/fa7fc70e2cc74717b5faadcefd1644ad3e6c7f0b))


### Bug Fixes

* A catalog provider that's down stays in use -- library links kept ([d7e5264](https://github.com/John-Butler3/Peeparr/commit/d7e5264fc8fa32bbe3b444d65a1d2b8532810a33))
* A library scene opens from the library while the catalog is down ([160063f](https://github.com/John-Butler3/Peeparr/commit/160063fbf5852c094a79e34a035dc44998dcd550))
* Favourite sites feed shows every favourite site on TPDB, not just one ([da0e944](https://github.com/John-Butler3/Peeparr/commit/da0e9444b36a343540a81efe72709d8182f622e6))
* Home banner dots in a centred row under the title ([043abb8](https://github.com/John-Butler3/Peeparr/commit/043abb863f47667b1dd913667570141a3b482926))
* Memory ceilings, so a leak restarts the app instead of locking the host ([744b589](https://github.com/John-Butler3/Peeparr/commit/744b589ab1dbebc8a3518a38457414435e846c29))
* Now Playing artwork -- the thumbnail cropped square, the logo meanwhile ([1b4eb14](https://github.com/John-Butler3/Peeparr/commit/1b4eb1439fc4b6bb4be01152be7ab2366263caae))
* Now Playing shows catalog scene thumbnails, not the logo ([99bf8bc](https://github.com/John-Butler3/Peeparr/commit/99bf8bc2a5758aad92c57abc8307af60da1754b1))
* Search, site and performer pages stop coming back empty when TPDB rate-limits ([baeb5cf](https://github.com/John-Butler3/Peeparr/commit/baeb5cfa3bdb73d19fd7c08a8b7efd8e1946083b))
* Swiping a card on the cull page works on touch screens ([e3e74d6](https://github.com/John-Butler3/Peeparr/commit/e3e74d6637e7cc67349affe4d6567d5d29067bf9))
* **web:** Bars at the top are solid; blur only behind the clock ([7c13ac4](https://github.com/John-Butler3/Peeparr/commit/7c13ac4371521623c8320ec5d069c973e1974556))
* **web:** Full screen on turning the phone, done the way Pornhub's player does ([c9d0549](https://github.com/John-Butler3/Peeparr/commit/c9d05490f05e7455b5ad04d263a59ea491859f21))
* **web:** Home carousel slides flat, side scenes stay inside the banner ([f0d50b5](https://github.com/John-Butler3/Peeparr/commit/f0d50b5a6150c1e2df111f65ef7dcd392d31405e))
* **web:** Nothing shows through behind the clock ([d67dacb](https://github.com/John-Butler3/Peeparr/commit/d67dacb2d8961545bc7571923c996091be0544ec))
* **web:** Solid strip behind the clock, no blur ([8c4584a](https://github.com/John-Butler3/Peeparr/commit/8c4584ae3fbce585ef2f3ecdba22cb13e359b45b))
* **web:** Status-bar glass is lighter and stops higher ([658a0fe](https://github.com/John-Butler3/Peeparr/commit/658a0fe5e21e33ed7df8d7a51827909ead550c4e))
* **web:** Status-bar glass no longer blurs the top bar ([073f6a9](https://github.com/John-Butler3/Peeparr/commit/073f6a97a21df95c345e3f2f91906cfbc94dd9cb))
* **web:** Top bar on a whole pixel, so its logo and buttons are sharp ([77aabb7](https://github.com/John-Butler3/Peeparr/commit/77aabb7d12313c9c0487a30350ff783560c4e71e))
* **web:** Top bar's logo and buttons stay sharp under its glass ([f4f0520](https://github.com/John-Butler3/Peeparr/commit/f4f0520949723884b3fc000d82e44be332109907))
* **web:** Top glass only frosts once the page scrolls under it ([26cd04c](https://github.com/John-Butler3/Peeparr/commit/26cd04c6ab03b3318f282d7a800adbb01e5d4fd9))


### Performance Improvements

* Scene page lookups in parallel; Upcoming answers at once ([332e58b](https://github.com/John-Butler3/Peeparr/commit/332e58b61b78a799fe527fbcd0961381c6c0c80c))
* TPDB answers cached in memory, slow requests logged ([447e64f](https://github.com/John-Butler3/Peeparr/commit/447e64f4f2174f0d9cab85a78765fa54ac77af49))

## [1.10.0](https://github.com/John-Butler3/Peeparr/compare/v1.9.0...v1.10.0) (2026-11-15)


### Features

* a performer's page lists the library scenes the catalog doesn't hold ([0e69d13](https://github.com/John-Butler3/Peeparr/commit/0e69d13ee5e9f114b61d4d5650231660394268cb))
* Purge deals the library in random order, afresh on every visit ([a4fa01c](https://github.com/John-Butler3/Peeparr/commit/a4fa01c01a399412e2755f6c31176cc941b0aa64))
* start a Stash scan for new videos or new images from Settings &gt; Indexing ([b2911ad](https://github.com/John-Butler3/Peeparr/commit/b2911ad4cd9b6eb4948eb087c340b4334ae995f4))
* **web:** previews start muted, with sound on request ([67e7214](https://github.com/John-Butler3/Peeparr/commit/67e7214a02bd7f02f7f0366184a82496f1b6bed0))
* **web:** Purge, in Settings: keep or delete library scenes one at a time, with a swipe ([d0acc50](https://github.com/John-Butler3/Peeparr/commit/d0acc50d1487ae630aac099e7c8172a30e3a8a31))


### Bug Fixes

* **galleries:** photos no longer stretch when zoomed in deep on iPhone ([8b3bd92](https://github.com/John-Butler3/Peeparr/commit/8b3bd92c2302eecead5da64c5da9e08e536efb6c))
* **web:** a toast's second line is readable (it was light on light) ([fbf52f6](https://github.com/John-Butler3/Peeparr/commit/fbf52f6d2166bab8b6ce9fd4bea79a6ee2582777))
* **web:** the lock screen and Apple TV show the scene's title and picture ([636b435](https://github.com/John-Butler3/Peeparr/commit/636b435958c718e419175c2ec9fbb75853b7230c))

## [1.9.0](https://github.com/John-Butler3/Peeparr/compare/v1.8.0...v1.9.0) (2026-11-03)


### Features

* Continue Watching updates at once and always lists part-watched scenes ([5eecf39](https://github.com/John-Butler3/Peeparr/commit/5eecf39990d6846c80856aa915aefe53dfc902a5))
* GitHub-style almond ripple on the launch logo, a quicker reveal, and popular performers and sites matched by the names TPDB's homepage shows ([edeaa99](https://github.com/John-Butler3/Peeparr/commit/edeaa993c68c42ef790fed3d92f38c77eaa23976))
* shuffle button on Home -- opens a random scene from the library ([260e0a9](https://github.com/John-Butler3/Peeparr/commit/260e0a932ebbc26ee14456978a3f92ea617ba5dd))
* **web:** a full-size site logo into a scene page's preview, which plays once ([7320176](https://github.com/John-Butler3/Peeparr/commit/7320176361bc43fe7cef9178008c180d5206916d))
* **web:** a scene page's preview carries on in the banner, and dims the page ([bbcb6a4](https://github.com/John-Butler3/Peeparr/commit/bbcb6a4a505df5323e6f05711178198f6a176dc9))
* **web:** a scene page's thumbnail plays its preview after a few seconds ([1774e1c](https://github.com/John-Butler3/Peeparr/commit/1774e1c08f5495cdf09062d9b46a07a9654103a6))
* **web:** local-only scenes open their performers' and site's own pages ([0e6d755](https://github.com/John-Butler3/Peeparr/commit/0e6d755204bd23368ae5a53f3ec208a81e78f8ca))
* **web:** More from names every woman in the scene ([f21629e](https://github.com/John-Butler3/Peeparr/commit/f21629e2046b59d0d860c33a2608ed034589d85c))
* **web:** previews have sound, with a mute button that lasts until a new page ([36b3abb](https://github.com/John-Butler3/Peeparr/commit/36b3abb1f88473197ec55694554924dae725a2b6))
* **web:** scene pages shrink the picture away until the scene is played ([3f34d1d](https://github.com/John-Butler3/Peeparr/commit/3f34d1d346fef8ac01cc877c898d7e163850998e))
* **web:** signed out, the loading logo stays still and only the sign-in slide plays ([ce414b8](https://github.com/John-Butler3/Peeparr/commit/ce414b856d8f9d14b0d9091eeefd9c3ee4e3cc1a))
* **web:** the loading logo shows straight away -- iOS launch images and a stylesheet that no longer holds up the first paint ([a697d35](https://github.com/John-Butler3/Peeparr/commit/a697d35a0e200eebcca75ba5b7f1d1161e754b1d))
* **web:** the logo's almond rings pulse gently on the launch screen and sign-in page ([1e5ab87](https://github.com/John-Butler3/Peeparr/commit/1e5ab8700565f81b2c83d6f82375e24e92f4ff98))
* **web:** the site's logo, then a slow fade, into a scene page's preview ([17c240b](https://github.com/John-Butler3/Peeparr/commit/17c240b270a902861390a5a14d29ec0055ce563d))


### Bug Fixes

* **api:** popular performers from the homepage's top list, as the performers themselves ([a9663fd](https://github.com/John-Butler3/Peeparr/commit/a9663fdbfd325a48ec78834ef436122470ceea49))
* **player:** the previous scene's picture no longer shows on the next one ([f447351](https://github.com/John-Butler3/Peeparr/commit/f4473516419aa9849da3f93d313b9f4ebcaa26a1))
* **web:** a preview's sound stops with its page, and none starts after ([fa24893](https://github.com/John-Butler3/Peeparr/commit/fa248930b1060478eae92a6fe0ecd53c6c0ce650))
* **web:** animation audit -- states that return, steady text and matching exits ([3b50f68](https://github.com/John-Butler3/Peeparr/commit/3b50f687acfbce7aaaafcf18931bbe0857b12947))
* **web:** Continue Watching doesn't flash scenes that have left it, and leaves smoothly ([951887e](https://github.com/John-Butler3/Peeparr/commit/951887e4ca31bf3ad693a52003d02763a965e8cd))
* **web:** Continue Watching measures its real height, so the rows below don't jump ([b2219c4](https://github.com/John-Butler3/Peeparr/commit/b2219c44419b78bb9a898db98c5426686a56e25a))
* **web:** marking a scene unwatched clears its progress everywhere at once ([d2e659d](https://github.com/John-Butler3/Peeparr/commit/d2e659d1f51117973d0dbda709c37acf0e552159))
* **web:** previews in Similar and More from work again on scene pages ([cba3400](https://github.com/John-Butler3/Peeparr/commit/cba340079f5310e748aea06a4294adf21edc19c9))


### Performance Improvements

* compressed, cached and loaded-on-demand pages, and quicker video starts ([4147285](https://github.com/John-Butler3/Peeparr/commit/414728538f3eee77da3e010431936effb709cd01))
* More from a scene's performers comes straight from the library index ([a7581cb](https://github.com/John-Butler3/Peeparr/commit/a7581cb39b8d9aa29cc6cbbbae8e5bb43a69237a))

## [1.8.0](https://github.com/John-Butler3/Peeparr/compare/v1.7.0...v1.8.0) (2026-10-26)


### Features

* "More from &lt;performer&gt;", and a new "Similar scenes" by tags ([c248be2](https://github.com/John-Butler3/Peeparr/commit/c248be24556ee43338cbefc28e79060de503acb5))
* delete a scene from the library -- its files in Stash, and from Whisparr ([14ddbe8](https://github.com/John-Butler3/Peeparr/commit/14ddbe881910e10bc5e50f8b8de4ab57c8cd9a31))
* **player:** chapters -- a scene's markers under the video, tap to play from there ([ab7b52a](https://github.com/John-Butler3/Peeparr/commit/ab7b52a578a6124a5dcb00c415e9968e00478890))
* Up next is a random few you haven't played; Similar scenes matches its shelf ([17123b8](https://github.com/John-Butler3/Peeparr/commit/17123b8d124a1ec6b7db046bed815a0e7888f847))


### Bug Fixes

* **api:** popular performers and sites are the popular ones, not the newest ([90283c2](https://github.com/John-Butler3/Peeparr/commit/90283c27a0c6716adde77df7964bd404ccd1e18d))
* **player:** a short swipe down on a paused scene no longer freezes it part-way ([a97d0d5](https://github.com/John-Butler3/Peeparr/commit/a97d0d503da7d58ea164ac8102fbdfdba4239dea))
* **player:** a streamed scene's "watch the full scene" pop-up can be closed ([ebe5f1e](https://github.com/John-Butler3/Peeparr/commit/ebe5f1ee3202f973ab5cacbdda283e8d65ce6ff6))
* **player:** a swipe across the playing video no longer leaves it frozen part-way ([545e539](https://github.com/John-Butler3/Peeparr/commit/545e53945fc94cd884bcbc53001564c52caeef9c))
* **web:** a page left behind a scene no longer stays at the bottom of the next one ([f7fa017](https://github.com/John-Butler3/Peeparr/commit/f7fa0178f11a8901a3600619556c06b2272091ec))


### Miscellaneous Chores

* release 1.7.1 ([c37b8a0](https://github.com/John-Butler3/Peeparr/commit/c37b8a06063d9ae27f34e8eb79e1147be02afeb2))
* release 1.8.0 ([d62bccc](https://github.com/John-Butler3/Peeparr/commit/d62bccccb675d9d602c0e35eb6f8ea7b79838ef9))

## [1.7.0](https://github.com/John-Butler3/Peeparr/compare/v1.6.0...v1.7.0) (2026-10-18)


### Features

* **player:** a Picture in picture button, on the scene page and the miniplayer ([71d2259](https://github.com/John-Butler3/Peeparr/commit/71d22591bed9f3bf52f5812836281dbb51689d30))
* **player:** choose a lower video quality for slow connections ([f13e322](https://github.com/John-Butler3/Peeparr/commit/f13e322b87beec3c72956a4c4385a0ee07978d80))
* **player:** leaving the app while a scene plays carries it on in picture-in-picture ([b2f6379](https://github.com/John-Butler3/Peeparr/commit/b2f6379404ceb29b6c19f4c0267a0767988adc41))
* **player:** playback settings behind one button; picture-in-picture via Safari from the home screen ([bebfe57](https://github.com/John-Butler3/Peeparr/commit/bebfe57aa583cb633f0924c09b5fc1a6389709d7))
* **player:** the quality menu shows a scene's original resolution ([15a07d3](https://github.com/John-Butler3/Peeparr/commit/15a07d32644cd5526c562c81af70380cafa137cf))
* popular performers -- a row on Home, and Performers opens on them ([b7c30c5](https://github.com/John-Butler3/Peeparr/commit/b7c30c56b1e1559b72bceebe862b71c263a10692))
* popular sites -- a row on Home, and Sites opens on them ([2facadd](https://github.com/John-Butler3/Peeparr/commit/2facaddffc6260f5c8d00077abeb6048a47dba76))


### Bug Fixes

* **home:** Continue Watching shows a scene as soon as you leave it ([73fee29](https://github.com/John-Butler3/Peeparr/commit/73fee29d39885ca4a889c9fdfd2e9c6f95b2afa9))
* orange Play on a performer's page too (Pornhub creators' scenes) ([e2bd53a](https://github.com/John-Butler3/Peeparr/commit/e2bd53a972e91253b0d7a36aa259fe781b8e2c07))
* **web:** swiping a playing scene down no longer stalls as it starts ([b1a7b80](https://github.com/John-Butler3/Peeparr/commit/b1a7b80d742ee4b1b725c6e718bbdb128e48bc97))

## [1.6.0](https://github.com/John-Butler3/Peeparr/compare/v1.5.0...v1.6.0) (2026-10-17)


### Features

* **home:** banner mixes new scenes with random unwatched ones ([1c52571](https://github.com/John-Butler3/Peeparr/commit/1c52571c1592245afb1f98f30bab978b3e02f061))
* **player:** pages fade under the moving video, which stays in front ([35180ac](https://github.com/John-Butler3/Peeparr/commit/35180acc50c8482cd10a2260853832f0caab5d94))
* **player:** swipe a paused scene away; swipe the miniplayer back up ([1bbf271](https://github.com/John-Butler3/Peeparr/commit/1bbf271cb73d4eba330e2b1f24e6087aa90e7ca3))
* **player:** the video flies into and out of the miniplayer ([5b06df3](https://github.com/John-Butler3/Peeparr/commit/5b06df3989d74014c55b3fbca941de58eb3e7cfb))
* stream Pornhub scenes in Peeparr, like library scenes ([7c786fc](https://github.com/John-Butler3/Peeparr/commit/7c786fcb2f6d878dd8abd9ed195ab181287427b3))
* **web:** on Performers and Sites, the search icon types in the page's own filter ([ee3d1b4](https://github.com/John-Butler3/Peeparr/commit/ee3d1b43d5cec7ad26759dcb5004c2af4a687d70))
* **web:** pages stay alive; swipe the video down by hand, in front ([26a46d5](https://github.com/John-Butler3/Peeparr/commit/26a46d5272d96bc95f86f482405ece20cfcc4271))
* **web:** Pornhub's controls fade, swipe down anywhere; orange Play on streamable cards; one-box studio filter ([b9fd390](https://github.com/John-Butler3/Peeparr/commit/b9fd390e3a214bf648e5eba278e52f5bacd11187))
* **web:** swipe heads for the miniplayer over the page you came from ([97d50da](https://github.com/John-Butler3/Peeparr/commit/97d50da763e526061c09586af8259d6ce962ea3a))


### Bug Fixes

* **api:** a performer's scenes filter by every site picked, not just the first ([6006da9](https://github.com/John-Butler3/Peeparr/commit/6006da9fbf707d2c9e2f4175a2f1acae478b6b39))
* **home:** the banner's unwatched picks were all being dropped ([0aa78a3](https://github.com/John-Butler3/Peeparr/commit/0aa78a3c65e48aed9f36b8ba1eaec4b914377df7))
* **player:** AirPlay keeps playing into and out of the miniplayer ([e78de94](https://github.com/John-Butler3/Peeparr/commit/e78de941607e93c9e24dbc59576996c0932b1701))
* **player:** AirPlay to Apple TV ([ee0f8d7](https://github.com/John-Butler3/Peeparr/commit/ee0f8d7b8e024a1cfe3bd92ceff2733af201c36f))
* **player:** keep playing when AirPlay starts; miniplayer flights that show ([601c562](https://github.com/John-Butler3/Peeparr/commit/601c562adee179eaaba118ec406233cb0a342367))
* **web:** no jolt from the sign-in logo into the launch splash ([55c7307](https://github.com/John-Butler3/Peeparr/commit/55c7307c4281abff79dd0422b73d31c837e1e324))
* **web:** picking a site no longer jumps to the top, and clears the search ([59109b3](https://github.com/John-Butler3/Peeparr/commit/59109b361d559cf548839d39f1272949a92e0227))
* **web:** streamed scenes play with one tap and shrink cleanly into the miniplayer ([58b9c5c](https://github.com/John-Butler3/Peeparr/commit/58b9c5c8e295288132f95947324094f841cc9e54))
* **web:** streamed scenes' label and layers stop crowding other things ([86e6cf6](https://github.com/John-Butler3/Peeparr/commit/86e6cf6206978db02326494517164981b42f6d15))
* **web:** studio filter: clear the whole selection, results float, focus stays in the box ([863a85b](https://github.com/John-Butler3/Peeparr/commit/863a85b80386329a615bb8033f0317ab9f2c6c1a))
* **web:** swiping a video down no longer drags the whole page down with a black gap ([017c732](https://github.com/John-Butler3/Peeparr/commit/017c732a0a785002ed3971045465800fcde2fe9e))
* **web:** the search icon types straight away again; Clear filters on Performers and Sites ([250cd31](https://github.com/John-Butler3/Peeparr/commit/250cd317f3440f61507dde50dd58039e058f9944))

## [1.5.0](https://github.com/John-Butler3/Peeparr/compare/v1.4.0...v1.5.0) (2026-10-16)


### Features

* **galleries,home:** carousel swipes, safe deep zoom, smoother hero hand-off ([b8e2065](https://github.com/John-Butler3/Peeparr/commit/b8e2065ff13e86471642650ec89a4ace01251d26))
* **galleries:** full-resolution pictures in the image viewer ([683b060](https://github.com/John-Butler3/Peeparr/commit/683b06084747dccdadebc27b6ae1dc83321b5b33))
* **galleries:** smooth photo zoom, and galleries load more as you scroll ([00c3b00](https://github.com/John-Butler3/Peeparr/commit/00c3b0085064868d1c9478d3d97953413ff298af))
* **galleries:** swipe down to close the photo viewer ([f77fefd](https://github.com/John-Butler3/Peeparr/commit/f77fefd6f3896081801c040d0855ac9966477384))
* **galleries:** uncropped previews and pinch-to-zoom photo viewer ([e72b104](https://github.com/John-Butler3/Peeparr/commit/e72b104d463140b8f75b5121b10312be388419d0))
* **proxmox:** LXC installs and updates from prebuilt release bundles ([a7646a0](https://github.com/John-Butler3/Peeparr/commit/a7646a01b6ec7f128d6b525e8662fd17c983d7f1))
* **web:** swipe in from the left edge to go back ([10abe9d](https://github.com/John-Butler3/Peeparr/commit/10abe9da8cca4dff87d2f987eeb8098e2c8b0dd5))


### Bug Fixes

* **deps:** drop vulnerable sprintf-js from the test tooling ([59c6eb8](https://github.com/John-Butler3/Peeparr/commit/59c6eb8ac26001c04d016bb432572d7eb95adafb))
* **galleries:** zoom photos in much further again ([d1129ec](https://github.com/John-Butler3/Peeparr/commit/d1129ecb9c07c26e862bd841a2c44923548ccb6c))
* **galleries:** zoomed photos are drawn from the full-resolution pixels ([638fcf3](https://github.com/John-Butler3/Peeparr/commit/638fcf34cd964b1f396d1366917c96432569c5a8))
* **proxmox:** name the repository when attaching the release bundle ([77ef3d3](https://github.com/John-Butler3/Peeparr/commit/77ef3d32954a3c35adea329aa8455bcff7fd81e7))
* **proxmox:** run the release bundle script with bash ([eb3651e](https://github.com/John-Butler3/Peeparr/commit/eb3651e218fd87fc72757cf992b44f2bdf4aced5))
* **security:** status check only shows the version when signed in ([38887a9](https://github.com/John-Butler3/Peeparr/commit/38887a97437e6c021fbf4af3620a5baefc2d1d74))

## [1.4.0](https://github.com/John-Butler3/Peeparr/compare/v1.3.0...v1.4.0) (2026-10-16)


### Features

* **setup:** choose remote access through a reverse proxy ([cd8b51e](https://github.com/John-Butler3/Peeparr/commit/cd8b51eac6dfe1bcbf23d5b3fb31653d168a17cb))


### Bug Fixes

* **home:** new scenes and their thumbnails show up promptly ([98e68fa](https://github.com/John-Butler3/Peeparr/commit/98e68fa87228d82fb4408a89f1323dae4a76772a))
* **mobile:** Library takes you back to Library from Series and Galleries ([14faf19](https://github.com/John-Butler3/Peeparr/commit/14faf190695416a9f55bf8d424bb7bdb9997c3d6))
* **security:** ready for exposure behind a reverse proxy ([4012b5c](https://github.com/John-Butler3/Peeparr/commit/4012b5cefed61e4c9300069d302486d776759e7f))


### Reverts

* card thumbnails back to Stash's originals ([a14ec83](https://github.com/John-Butler3/Peeparr/commit/a14ec839499db6a25b65c4695048471e3fe5a898))

## [1.3.0](https://github.com/John-Butler3/Peeparr/compare/v1.2.0...v1.3.0) (2026-10-15)


### Features

* **mobile:** new bottom bar with a Library tray ([d640aa5](https://github.com/John-Butler3/Peeparr/commit/d640aa593399efb858fdcc58e80c4be039cf3c25))
* **navigation:** back buttons go back to where you actually came from ([5c72b62](https://github.com/John-Butler3/Peeparr/commit/5c72b6273c860bd49e559b09276836234585c83b))
* **search:** live results drop down under the search boxes ([864410e](https://github.com/John-Butler3/Peeparr/commit/864410e5c7e696a6cc98416dc219675473968834))


### Bug Fixes

* **mobile:** swipe the menu sheet down to close it ([6699fb4](https://github.com/John-Butler3/Peeparr/commit/6699fb4f9f7bdc5dd443ad43727f0352193e2e37))


### Performance Improvements

* **thumbnails:** smaller card thumbnails, resized on the server ([8350b7c](https://github.com/John-Butler3/Peeparr/commit/8350b7c890855de9e960af0d08cbbe85f1901446))

## [1.2.0](https://github.com/John-Butler3/Peeparr/compare/v1.1.0...v1.2.0) (2026-10-15)


### Features

* **upcoming:** a calendar of what's coming up ([9731ba7](https://github.com/John-Butler3/Peeparr/commit/9731ba776d948e7b95c8e8012958477c518575a9))

## [1.1.0](https://github.com/John-Butler3/Peeparr/compare/v1.0.1...v1.1.0) (2026-10-15)


### Features

* **branding:** rings behind the logo's figure ([da2974b](https://github.com/John-Butler3/Peeparr/commit/da2974b86bae05d9d97f296988581d35e62ffe0a))


## [1.0.1](https://github.com/John-Butler3/Peeparr/compare/v1.0.0...v1.0.1) (2026-10-15)


### Features

* **branding:** discreet logo in the banner's style, also on the home screen ([270cdef](https://github.com/John-Butler3/Peeparr/commit/270cdefb7a60af357133193e7eaf97f7b19dd604))
* **scenes:** mark a library scene as unwatched ([0b772cc](https://github.com/John-Butler3/Peeparr/commit/0b772cc7f6e092f36bb9412c8f6715d30336ff3b))


### Bug Fixes

* **security:** harden against common self-hosted app flaws ([60e368f](https://github.com/John-Butler3/Peeparr/commit/60e368ff79920dc78261ce4e3af3dfcec9fb859b))
* **security:** pass the metadata network setting through compose ([0c9bf58](https://github.com/John-Butler3/Peeparr/commit/0c9bf585af1bf9ca557f6e8d28222b4f67882c9b))

## [1.0.0](https://github.com/John-Butler3/Peeparr/releases/tag/v1.0.0) (2026-10-15)

The first release as **Peeparr**: a self-hosted central hub for your adult library.

### Highlights

* **New look:** a redesigned app around your library, with a glass-style phone navigation bar, smooth page changes and a launch animation.
* **Home:** a banner of the newest scenes in your library with previews (and a soft glow on wide screens), Pick up where you left off, Fresh in your library and Popular right now (ThePornDB's own popular list with a saved website login).
* **Previews everywhere:** hover a scene, or just stop scrolling on a phone, and its Stash preview plays.
* **Discover and request:** Popular, Latest and Oldest on the Scenes page, one-tap requests, and each scene's status (requested, downloading, importing, failed) right beside its title.
* **Watching:** scene pages that resume where you stopped, a miniplayer that carries on as you browse and returns to the scene, swipe down to minimise, lock-screen controls, series played in order, and Up next with related library scenes (even for scenes you don't have yet).
* **Performers and studios:** a photo-collage banner, headers that dock as you scroll, Favorite and Monitor (new scenes requested automatically), studio logos on a matching background.
* **Search:** performers, sites and scenes from one box, a few of each with Show more.
* **Setup:** a step-by-step guide for ThePornDB as the catalog, including the Whisparr-Eros command, ready to copy.

## Before Peeparr

Peeparr is built on [Stasharr Portal](https://github.com/enymawse/stasharr-portal) by [enymawse](https://github.com/enymawse). The entries below are its releases.

### [0.2.0](https://github.com/enymawse/stasharr-portal/compare/v0.1.0...v0.2.0) (2026-06-03)


### Features

* **runtime:** expose built app version metadata ([#14](https://github.com/enymawse/stasharr-portal/issues/14)) ([6d7a5a2](https://github.com/enymawse/stasharr-portal/commit/6d7a5a29a60050af6de667db27e39c599a5bda6b))


### Bug Fixes

* mem leak ([#19](https://github.com/enymawse/stasharr-portal/issues/19)) ([915d26f](https://github.com/enymawse/stasharr-portal/commit/915d26f0f334324bd65ab34e13473eef4ee58132))
* **sp-api:** avoid retained prisma batch query strings ([#27](https://github.com/enymawse/stasharr-portal/issues/27)) ([6767583](https://github.com/enymawse/stasharr-portal/commit/6767583b1d60981323d08488821815d3e1d46b2d))
* **sp-api:** harden indexing memory behavior ([#18](https://github.com/enymawse/stasharr-portal/issues/18)) ([6f0417a](https://github.com/enymawse/stasharr-portal/commit/6f0417a970649b01d67479e2a7308109dfd7799c))
* **stashdb:** surface provider network timeout details ([#25](https://github.com/enymawse/stasharr-portal/issues/25)) ([4eeb6ee](https://github.com/enymawse/stasharr-portal/commit/4eeb6ee145bb0f1badef49ec5ec955bc38defeed)), closes [#24](https://github.com/enymawse/stasharr-portal/issues/24)

### 0.1.0 (2026-04-14)


### Features

* **acquisition:** polish acquisition pipeline surface ([b4d9ddb](https://github.com/enymawse/stasharr-portal/commit/b4d9ddb51a6263c5e599db602f6950dc6a691c4f))
* **acquisition:** replace requests page with acquisition feed ([0393fab](https://github.com/enymawse/stasharr-portal/commit/0393fab88d75e2d5ba8a4bc56464a5fe40fb0c92))
* add local postgres and initial prisma migration ([1135288](https://github.com/enymawse/stasharr-portal/commit/1135288a051d7ae8791484968f553759cf70e9f3))
* **api:** add integrations module for managing service configs ([af7a394](https://github.com/enymawse/stasharr-portal/commit/af7a3942f757d8601edd45c897ee6f03e12a5b4a))
* **api:** add setup status endpoint ([3c153a2](https://github.com/enymawse/stasharr-portal/commit/3c153a29b448b049b7167a3b0ec6d1345f0c1ea3))
* **api:** add setup status endpoint ([47b5be7](https://github.com/enymawse/stasharr-portal/commit/47b5be7e547a51c5124f71c363ebc05274de32d6))
* **api:** add Whisparr adapter and integrate scene status overrides with fallback + tests ([b5cb559](https://github.com/enymawse/stasharr-portal/commit/b5cb55959955f5a0d6740ccdc33aaaf1a3c60112))
* **auth:** add single-admin local authentication ([#6](https://github.com/enymawse/stasharr-portal/issues/6)) ([78ab7d4](https://github.com/enymawse/stasharr-portal/commit/78ab7d495d5ce4a53993c15572a9f9a2ee3fcca4))
* bootstrap SP stack (Angular, NestJS, Prisma, Postgres, health endpoint) ([8a3f053](https://github.com/enymawse/stasharr-portal/commit/8a3f05369252d108bcfcf6ae0c6b9789f6e33389))
* **browsing:** finalize scenes and library split ([5f1f01c](https://github.com/enymawse/stasharr-portal/commit/5f1f01ce688446e3e27719f7b0b7d4cf2eafc8b7))
* **catalog:** lock provider identity per instance ([84a90c1](https://github.com/enymawse/stasharr-portal/commit/84a90c18db903ca99f0a77b5cfa76f815d701dcc))
* **db:** add integration configuration model ([2ecedfc](https://github.com/enymawse/stasharr-portal/commit/2ecedfcf82345744f75224b379b5c57f16b84be9))
* **deployment:** add self-hosted compose stack ([b64b026](https://github.com/enymawse/stasharr-portal/commit/b64b026b3919f47b484ae361b25bedc2568fd5ca))
* **deployment:** simplify standalone self-hosted compose install ([#4](https://github.com/enymawse/stasharr-portal/issues/4)) ([a4c652d](https://github.com/enymawse/stasharr-portal/commit/a4c652d1c941d3f9dee0fc009de2871ad497ea56))
* **discover:** add endless scrolling for trending scenes ([7f21637](https://github.com/enymawse/stasharr-portal/commit/7f216377ee75617acc10b1f23b98914d55bd6334))
* **discover:** add post-setup trending feed from StashDB ([68c1192](https://github.com/enymawse/stasharr-portal/commit/68c1192abbe26dd131f8dfee74d96c38f720b8fa))
* **discover:** enrich trending scenes feed with metadata and images ([eaa9b3d](https://github.com/enymawse/stasharr-portal/commit/eaa9b3ddf52d51163bff6f1c96e7b470f8237363))
* **discover:** expose studioImageUrl and redesign discover cards with overlay status icons ([8bf582c](https://github.com/enymawse/stasharr-portal/commit/8bf582cd3dd39b891782dd7023a911df1af98f94))
* **discover:** normalize StashDB trending scene response and enrich UI cards ([b7ac0de](https://github.com/enymawse/stasharr-portal/commit/b7ac0de74acbd60c07b21ee506fe92bbecd68298))
* **discovery:** add active catalog provider routing ([17c1f8a](https://github.com/enymawse/stasharr-portal/commit/17c1f8afbe49b95d11e4654e8b7ee8183d7d511e))
* **discovery:** consolidate discovery into scenes ([95d60e6](https://github.com/enymawse/stasharr-portal/commit/95d60e6066c79e7a5505cdfb84d8ddd8ab7bc2aa))
* **favorites:** add toggle actions and thread studio favorite read-state ([7d32fec](https://github.com/enymawse/stasharr-portal/commit/7d32fec3855a1c11c882851931b794951bfa4da6))
* **home:** add custom stash rails ([524922d](https://github.com/enymawse/stasharr-portal/commit/524922d7ae8ed3ca399b5001521fe713b786ec48))
* **home:** add custom stashdb scene rails ([43a6b64](https://github.com/enymawse/stasharr-portal/commit/43a6b64f65953a8586587b6f78c4b46e2a3d09b8))
* **home:** add favorites-driven landing page ([b8ad2f1](https://github.com/enymawse/stasharr-portal/commit/b8ad2f12ae1b1ffad749aef3ed32c30323a6d6f8))
* **home:** add hybrid rails ([d303c62](https://github.com/enymawse/stasharr-portal/commit/d303c62cc5c7c0b0d878b896c35827b700f843ac))
* **home:** add local stash rail filters ([3d24dd5](https://github.com/enymawse/stasharr-portal/commit/3d24dd5f784c9571921d71e478a22d7c76cd0130))
* **home:** add stash favorite overlays ([18e9c50](https://github.com/enymawse/stasharr-portal/commit/18e9c5091089985b9cef186b0278813d6de97f2f))
* **home:** add stash-backed library rail ([a31b593](https://github.com/enymawse/stasharr-portal/commit/a31b593db551b992bb24b202358016c643853a90))
* **home:** persist customizable rails ([251470c](https://github.com/enymawse/stasharr-portal/commit/251470cbebb2d5a3efc7860deea9528b69316052))
* **indexing:** bulk sync stash availability and trust fresh evidence ([50b2237](https://github.com/enymawse/stasharr-portal/commit/50b22370d950065c59357982fdc59d17b185d028))
* **indexing:** reduce sync churn and cache acquisition counts ([c24d34e](https://github.com/enymawse/stasharr-portal/commit/c24d34ef9b78d5e1e2f262feae75bc5f565031ce))
* **library:** add local stash library explorer ([ce2fec8](https://github.com/enymawse/stasharr-portal/commit/ce2fec89ac719d967af97ff02e49b6067810154f))
* **library:** polish local browsing UX ([ae7818b](https://github.com/enymawse/stasharr-portal/commit/ae7818b9180ef7623f9d0562658979f618e1026c))
* **onboarding:** harden first-run readiness flow ([#13](https://github.com/enymawse/stasharr-portal/issues/13)) ([c8b099c](https://github.com/enymawse/stasharr-portal/commit/c8b099c84cb7c154b6e5085c5db1f41c7f0a895c))
* **pagination:** standardize default feed page size to 24 ([cd128e0](https://github.com/enymawse/stasharr-portal/commit/cd128e033ed85b599ab3b93cb06142b49f2516c6))
* **performers:** add performer details page and scoped scenes feed ([5559e63](https://github.com/enymawse/stasharr-portal/commit/5559e632d52805822d2ab879e207744c261a8786))
* **performers:** add performers page and API feed ([3b308d7](https://github.com/enymawse/stasharr-portal/commit/3b308d76263d31b5e65295c46865576d666f72e4))
* **requests:** add queue-scoped requests feed and page ([fea3155](https://github.com/enymawse/stasharr-portal/commit/fea3155464896c3fdd39c54bcd6a9e723d261912))
* **requests:** add scene-page Whisparr request workflow ([02c7d44](https://github.com/enymawse/stasharr-portal/commit/02c7d449e47a61604fde1136ca3c3f42a8751f39))
* **runtime-health:** propagate live integration outages ([d12264e](https://github.com/enymawse/stasharr-portal/commit/d12264e9acf6eb1f2c8f5f80e9648710e4b33781))
* scaffold Angular frontend app ([41344da](https://github.com/enymawse/stasharr-portal/commit/41344daef79428e32b977011358be9e2dc659bfd))
* scaffold NestJS backend app ([898d233](https://github.com/enymawse/stasharr-portal/commit/898d233a3e801433695669991faf9048da1cfa6f))
* **scene-details:** add conditional "View in Whisparr" hero action ([1b4b6a0](https://github.com/enymawse/stasharr-portal/commit/1b4b6a05f5074df4d7874fbc1ba3f0786404c2d2))
* **scene-details:** add Stash availability lookup and hero actions ([c0c2992](https://github.com/enymawse/stasharr-portal/commit/c0c2992c923d940e98bbd2d075ce38e0ae085b19))
* **scene-details:** add studio logo URL and hero top-right overlay ([60adaa7](https://github.com/enymawse/stasharr-portal/commit/60adaa7a2de7afb35576464d7bdecaceed22f9ad))
* **scene-details:** make hero studio logo clickable via normalized studioUrl ([e590581](https://github.com/enymawse/stasharr-portal/commit/e590581179d1ad0dff388ef095a0918bec0de5fc))
* **scene-lifecycle:** align scenes with acquisition pipeline ([0932671](https://github.com/enymawse/stasharr-portal/commit/09326718b98b695b01b726d324b4c448557f843d))
* **scene-page:** present request workflow in cinematic modal ([1cc5d4a](https://github.com/enymawse/stasharr-portal/commit/1cc5d4a9a1ba75dbd982222e962159d13fb5eec0))
* **scene-status:** implement Scene Status Display ([5249200](https://github.com/enymawse/stasharr-portal/commit/52492006f4cd92091208bfb06c2e013c68317c10))
* **scene-status:** make failed scenes retryable ([e3cb698](https://github.com/enymawse/stasharr-portal/commit/e3cb69834094d95c0fd7316a85001e9218363df9))
* **scene-status:** resolve status via Whisparr movie+queue semantics ([ff6d024](https://github.com/enymawse/stasharr-portal/commit/ff6d024223e9cc2ef3ca64724af6069a027e5b6d))
* **scene:** add scene details page and backend endpoint ([c9f2cff](https://github.com/enymawse/stasharr-portal/commit/c9f2cfffff3ed98ca73e8aff39a957080c7507bd))
* **scenes:** add filter and sort controls scaffold ([b8288ec](https://github.com/enymawse/stasharr-portal/commit/b8288ec10f5bbd419c674abf18ac0c98d03dd573))
* **scenes:** add paginated date-sorted scenes feed and page ([1e72794](https://github.com/enymawse/stasharr-portal/commit/1e72794cbed24cfe4c2e1f41b07ea0b7da3525a6))
* **scenes:** add real tag filtering with match modes and dynamic tag search ([808fde8](https://github.com/enymawse/stasharr-portal/commit/808fde8803961b673159235eb480feffe619d5fd))
* **scenes:** wire /scenes sort control through API to StashDB queryScenes ([cb53a12](https://github.com/enymawse/stasharr-portal/commit/cb53a129bf2e8f642292068648a31afdace4b55b))
* **scenes:** wire favorites filter through /scenes to StashDB queryScenes ([879d454](https://github.com/enymawse/stasharr-portal/commit/879d45491966fdb062945c94291b7d7195e445a3))
* **settings:** add indexing sync operations page ([629cec6](https://github.com/enymawse/stasharr-portal/commit/629cec68a799325b419de3802e646a36230e9ab5))
* **settings:** add tabbed service settings with integration tests and about metadata ([7ef80ea](https://github.com/enymawse/stasharr-portal/commit/7ef80eac53891b3e36e6e5c53b3719f98d120754))
* **settings:** align repair UX with setup readiness ([17a1f02](https://github.com/enymawse/stasharr-portal/commit/17a1f02253737e25b6e90041e83dda5c088cd012))
* **settings:** implement integration management, reset actions, and health view ([a42af2f](https://github.com/enymawse/stasharr-portal/commit/a42af2f9f5c095630c23c9e0c3ddafcd1aa33290))
* **sort:** add direction support and integrated icon toggle UX ([5bb0b0e](https://github.com/enymawse/stasharr-portal/commit/5bb0b0e2e2daf3f8541fe1dcaee5e212c958182d))
* **sp-web,sp-api:** optimize card image loading with stashdb size params ([72488a9](https://github.com/enymawse/stasharr-portal/commit/72488a9825aa869111fa4fcd76d5eb5b35109712))
* **sp-web:** add global image obscuration toggle ([a3cc1fd](https://github.com/enymawse/stasharr-portal/commit/a3cc1fde0b55f6c4041591eeae169f7d55d225b6))
* **sp-web:** add global toast notifications for action feedback ([58929a5](https://github.com/enymawse/stasharr-portal/commit/58929a5893e1ff533b9e14327d89eb91a819fdcb))
* **sp-web:** add phone bottom navigation shell ([#12](https://github.com/enymawse/stasharr-portal/issues/12)) ([1899354](https://github.com/enymawse/stasharr-portal/commit/189935488019ce8ce7a61ce410fd1e58086ea4d3))
* **sp-web:** add PrimeNG request modal foundation ([0f9e430](https://github.com/enymawse/stasharr-portal/commit/0f9e430e2c82bf37157c550304980c453bc38305))
* **sp-web:** adopt confirm dialog and spinner loading states ([1aa872e](https://github.com/enymawse/stasharr-portal/commit/1aa872e5a1c7fc22e64a359f5b3b601367f359fa))
* **sp-web:** align library page with scenes browse layout ([#9](https://github.com/enymawse/stasharr-portal/issues/9)) ([4bf8d61](https://github.com/enymawse/stasharr-portal/commit/4bf8d61a01a72d71d67d8c9be85c3099ac5f0cf7))
* **sp-web:** align scene studio favorite control with studio identity ([a057bcd](https://github.com/enymawse/stasharr-portal/commit/a057bcd888a891e57d7519af48ab2cd6728dcfb5))
* **sp-web:** clarify external scene hero actions ([c1ae901](https://github.com/enymawse/stasharr-portal/commit/c1ae901cb7ac845d43914008805402d4014aff05))
* **sp-web:** guide setup readiness flow ([d1bbe9b](https://github.com/enymawse/stasharr-portal/commit/d1bbe9bf873037108c4e55b3b3e7b03c9b341978))
* **sp-web:** integrate remote filter search into multiselect controls ([382ecf2](https://github.com/enymawse/stasharr-portal/commit/382ecf27c6e0fa369777865b040c24e575558c43))
* **sp-web:** migrate performer filters to PrimeNG controls ([ec2c675](https://github.com/enymawse/stasharr-portal/commit/ec2c675b3df418a70704c820ae2a26e59fdc6a23))
* **sp-web:** migrate performers feed filters to PrimeNG controls ([4a4562f](https://github.com/enymawse/stasharr-portal/commit/4a4562fe68aa3e9a7f7e815dd8d173a8bfcc1202))
* **sp-web:** migrate scene hero actions to PrimeNG controls ([25226c4](https://github.com/enymawse/stasharr-portal/commit/25226c44ec9ba72aca599d9907e1832bac2e74db))
* **sp-web:** migrate scenes filters to PrimeNG controls ([329326f](https://github.com/enymawse/stasharr-portal/commit/329326fa601156a74ceab50d1a7077921f2621b7))
* **sp-web:** migrate settings page controls to PrimeNG ([9d677f8](https://github.com/enymawse/stasharr-portal/commit/9d677f83582826a375b0c24844733b7a3568ca76))
* **sp-web:** persist scene and performer filters in query params ([6b1d8c5](https://github.com/enymawse/stasharr-portal/commit/6b1d8c5ceeab1b6537c01e76067d3dc46fba59c9))
* **sp-web:** preserve scene tag labels in URL-backed filters ([b7c430c](https://github.com/enymawse/stasharr-portal/commit/b7c430cd250467dde08edbaec25093e96777dceb))
* **sp-web:** redesign scene card footer with persistent actions ([dd1f9eb](https://github.com/enymawse/stasharr-portal/commit/dd1f9eb4d167c64fb7b925f7a82c9ed15d2c5941))
* **sp-web:** reorganize settings into route-driven sections ([#10](https://github.com/enymawse/stasharr-portal/issues/10)) ([e1ac59d](https://github.com/enymawse/stasharr-portal/commit/e1ac59dbb35d1d26fef1828e471200a84174cc98))
* **sp-web:** share PrimeNG integration form fields across setup and settings ([32cea3b](https://github.com/enymawse/stasharr-portal/commit/32cea3bcf234390b6b52b06f7c6769abebee106a))
* **sp-web:** standardize contextual inline feedback with PrimeNG message ([f953628](https://github.com/enymawse/stasharr-portal/commit/f953628ce38a3ee96b0e909ca326d8ff422c55b6))
* **sp-web:** surface degraded integrations in app shell ([472cd56](https://github.com/enymawse/stasharr-portal/commit/472cd56247292533a899c3960093341d1fd9da38))
* **sp:** add global scenes studio filtering and studio deep links ([db3f75e](https://github.com/enymawse/stasharr-portal/commit/db3f75e081ddb0a18519aeb1699ca260977bdfb8))
* **studios:** add studio details page and API ([29f9e5d](https://github.com/enymawse/stasharr-portal/commit/29f9e5df260f500bb68b667672ff90e19e19be6c))
* **studios:** add studios feed page and API slice ([893aa2c](https://github.com/enymawse/stasharr-portal/commit/893aa2c0031a42696f15ddb2d140bd4dd41faee3))
* **web:** add card-level request CTA with shared modal workflow ([261e395](https://github.com/enymawse/stasharr-portal/commit/261e39506d6a713cc4c9a05b44f6259adf5c83d2))
* **web:** add collapsible left nav shell with scenes/settings stubs ([a40b52a](https://github.com/enymawse/stasharr-portal/commit/a40b52a2da7b07e16fc6af82a25c5376abb51a40))
* **web:** add global light/dark theme system with persisted toggle and tokenized UI colors ([a98d44e](https://github.com/enymawse/stasharr-portal/commit/a98d44e856e3fa4c3eadb1ef91891553aad84e0b))
* **web:** add initial setup flow for integrations ([f487838](https://github.com/enymawse/stasharr-portal/commit/f487838e7abf929d933539e0f181de02c2465a45))
* **web:** gate routes by setup status and preserve valid deep links ([7be2519](https://github.com/enymawse/stasharr-portal/commit/7be251901ff1b9ef755937df3e79de8737956c95))
* **web:** refine discover studio logo overlay with responsive brand plaque rendering ([3df3fc0](https://github.com/enymawse/stasharr-portal/commit/3df3fc0fcac7502c132c28d9bc376f7624ec71d9))
* **web:** rework scene details into Seerr-style hero with layered media and header actions ([72ea649](https://github.com/enymawse/stasharr-portal/commit/72ea649ae098eef92acf5d6f79d3039e0231994c))


### Bug Fixes

* **catalog:** persist provider identity across health failures ([6c8516c](https://github.com/enymawse/stasharr-portal/commit/6c8516c656059aba86c1d14730c530697fbaed00))
* **home:** remove custom hybrid rail support ([#8](https://github.com/enymawse/stasharr-portal/issues/8)) ([caa53a1](https://github.com/enymawse/stasharr-portal/commit/caa53a1e585249417612af26e60476eb4eff048e))
* **indexing:** make external scene refs provider-aware ([c231236](https://github.com/enymawse/stasharr-portal/commit/c23123677809dd6633db1b825825278c76909b06))
* **indexing:** scope external scene ids by provider ([2ca869f](https://github.com/enymawse/stasharr-portal/commit/2ca869f89fc5e8d002eddae8b257e0f78cd82191))
* **integrations:** make health and readiness reporting honest ([1c4145c](https://github.com/enymawse/stasharr-portal/commit/1c4145c9d13ed70cbc8d8e7573fa8c0d08c53b9f))
* **media:** proxy stash rail assets through the api ([67086fb](https://github.com/enymawse/stasharr-portal/commit/67086fb743f02f4845bf14698b6ad886ea34d4ad))
* **runtime-health:** actively probe integrations for live degraded banners ([3037581](https://github.com/enymawse/stasharr-portal/commit/30375814c4d58c36c8ef988579382b21a83aa54d))
* **runtime-health:** reconcile repair and reset flows ([36eeff9](https://github.com/enymawse/stasharr-portal/commit/36eeff93db900fa979482c2ae9d362274e3c05fc))
* **scene-status:** keep failed scenes visible but not requestable ([eb6d89d](https://github.com/enymawse/stasharr-portal/commit/eb6d89d4e7748a0abce68733d0991e812ba0d934))
* **scene-status:** prioritize Whisparr queue status ([2202ae8](https://github.com/enymawse/stasharr-portal/commit/2202ae8fff7720554548f51485ef2d7bf7f2a0df))
* **scene:** derive back link from navigation context ([a41b755](https://github.com/enymawse/stasharr-portal/commit/a41b75544351e2c807751b11bb8b5a0959415e5a))
* **settings:** serialize integration mutations page-wide ([78a5ff6](https://github.com/enymawse/stasharr-portal/commit/78a5ff63d769644d8133db1ceadd4acbbcefbab0))
* **sp-api:** source studios parent network from queryStudios parent ([621971e](https://github.com/enymawse/stasharr-portal/commit/621971e073d9058e2d70a928a018a0aeb1b68bbc))
* **sp-web:** fix request modal dropdown overlay behavior ([961b906](https://github.com/enymawse/stasharr-portal/commit/961b90640fe130c4a2e9c6f17589edcef5942030))
* **sp-web:** guard settings resets during active mutations ([18637cd](https://github.com/enymawse/stasharr-portal/commit/18637cdf9975f223cfc0af5ffe6e9ff1557a28a1))
* **sp-web:** polish studio detail source links and obscured logos ([55911f6](https://github.com/enymawse/stasharr-portal/commit/55911f618a8c8da0cd0896ae6652dbe3eb2d03c0))
* **sp-web:** preserve performer tag chip labels during search ([8efc43d](https://github.com/enymawse/stasharr-portal/commit/8efc43dac37cfa576aa935cb96873092ba956643))
* **sp-web:** prevent sort direction toggle on sort select interaction ([6e4991f](https://github.com/enymawse/stasharr-portal/commit/6e4991f91f7fa1d445c5c2e6b059f6b9fd4f1443))
* **stash:** correct scene deep-link path to /scenes/:id ([87ff6d8](https://github.com/enymawse/stasharr-portal/commit/87ff6d86684a80061121cac2e7819be3ed9e74a3))
* **web:** restore card click target and simplify feed hover content ([46043cc](https://github.com/enymawse/stasharr-portal/commit/46043cc19c798d733c472c3cafeac068587cace8))


### Performance Improvements

* **discover:** increase discover page size from 25 to 50 ([238809d](https://github.com/enymawse/stasharr-portal/commit/238809d46012600151eefe2abfe941b05fcaa7fd))
* **home:** back stash rails with library projection ([e7f14df](https://github.com/enymawse/stasharr-portal/commit/e7f14df281294c04431fd00ed64caecea72d20fd))
* **library:** add scalable search indexes ([4766480](https://github.com/enymawse/stasharr-portal/commit/47664806cb55c6f0615d0263f996506b9b36d1c2))
* **library:** optimize local library query paths ([c3fc542](https://github.com/enymawse/stasharr-portal/commit/c3fc542709dc77826f05ff2483a9eff85620e032))


### Miscellaneous Chores

* **release:** add repo-level release automation ([#1](https://github.com/enymawse/stasharr-portal/issues/1)) ([d846f2c](https://github.com/enymawse/stasharr-portal/commit/d846f2ce257f6e01c5ef0a40d6c9c1065c3031a0))
