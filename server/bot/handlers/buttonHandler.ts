import { ButtonInteraction, EmbedBuilder } from 'discord.js';

export async function handleButtonInteraction(interaction: ButtonInteraction) {
  if (interaction.customId === 'withdraw_money') {
    const embed = new EmbedBuilder()
      .setColor(0x00A8FF)
      .setTitle('💸 Withdraw Money')
      .setDescription(
        'To withdraw money from your vault, please create a ticket in the **withdraw money** channel.\n\n' +
        '❓ If you don\'t have access to it, request access in **ffa-chat**.'
      )
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: true });
  } 
  else if (interaction.customId === 'deposit_money') {
    const embed = new EmbedBuilder()
      .setColor(0x00FF00)
      .setTitle('💰 Deposit Money')
      .setDescription(
        'To deposit money into your vault, please create a ticket in the **deposit money** channel.\n\n' +
        '❓ If you don\'t have access to it, request access in **ffa-chat**.'
      )
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: true });
  }
}
