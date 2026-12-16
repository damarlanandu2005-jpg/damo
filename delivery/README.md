# delivery/
`recipient.pem` goes here: the OWNER's RSA public key. It is public by design and safe to commit. Until it exists, `tools/delivery/bundle.mjs make` refuses to build a bundle (owner input).
The matching private key never enters this repo or any Claude session; it is the GitHub secret `DELIVERY_PRIVATE_KEY`. See docs/DELIVERY.md.
