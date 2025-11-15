import { 
  SlashCommandBuilder, 
  ChatInputCommandInteraction, 
  EmbedBuilder,
  PermissionFlagsBits 
} from 'discord.js';
import { vaultService } from '../services/vaultService';

export const data = new SlashCommandBuilder()
  .setName('vault')
  .setDescription('Admin commands to manage vault balances')
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
  .addSubcommand(subcommand =>
    subcommand
      .setName('add')
      .setDescription('Add money to a user\'s vault')
      .addUserOption(option =>
        option.setName('user')
          .setDescription('The user to add money to')
          .setRequired(true)
      )
      .addIntegerOption(option =>
        option.setName('amount')
          .setDescription('Amount of RBX to add')
          .setRequired(true)
          .setMinValue(1)
      )
  )
  .addSubcommand(subcommand =>
    subcommand
      .setName('remove')
      .setDescription('Remove money from a user\'s vault')
      .addUserOption(option =>
        option.setName('user')
          .setDescription('The user to remove money from')
          .setRequired(true)
      )
      .addIntegerOption(option =>
        option.setName('amount')
          .setDescription('Amount of RBX to remove')
          .setRequired(true)
          .setMinValue(1)
      )
  )
  .addSubcommand(subcommand =>
    subcommand
      .setName('set')
      .setDescription('Set a user\'s vault balance')
      .addUserOption(option =>
        option.setName('user')
          .setDescription('The user to set balance for')
          .setRequired(true)
      )
      .addIntegerOption(option =>
        option.setName('amount')
          .setDescription('New balance amount')
          .setRequired(true)
          .setMinValue(0)
      )
  )
  .addSubcommand(subcommand =>
    subcommand
      .setName('view')
      .setDescription('View a user\'s vault information')
      .addUserOption(option =>
        option.setName('user')
          .setDescription('The user to view')
          .setRequired(true)
      )
  );

export async function execute(interaction: ChatInputCommandInteraction) {
  await interaction.deferReply({ ephemeral: true });

  try {
    const subcommand = interaction.options.getSubcommand();
    const targetUser = interaction.options.getUser('user', true);
    const discordUserId = targetUser.id;

    if (subcommand === 'add') {
      const amount = interaction.options.getInteger('amount', true);
      const { account, wasAutoCreated } = await vaultService.adjustBalance(discordUserId, amount, true);

      const embed = new EmbedBuilder()
        .setColor(0x00FF00)
        .setTitle('✅ Money Added')
        .setDescription(
          `Successfully added ${amount} RBX to ${targetUser.tag}'s vault` +
          (wasAutoCreated ? '\n\n⚠️ **Account auto-created!** Tell the user to:\n1. Run `/createaccount` to set their password\n2. Save their Account ID: `' + account.accountId + '`' : '')
        )
        .addFields(
          { name: '💰 New Balance', value: `${account.balance} RBX`, inline: true },
          { name: '🆔 Account ID', value: `\`${account.accountId}\``, inline: true }
        )
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });
    } 
    else if (subcommand === 'remove') {
      const amount = interaction.options.getInteger('amount', true);
      const { account } = await vaultService.adjustBalance(discordUserId, -amount, false);

      const embed = new EmbedBuilder()
        .setColor(0xFFA500)
        .setTitle('✅ Money Removed')
        .setDescription(`Successfully removed ${amount} RBX from ${targetUser.tag}'s vault`)
        .addFields(
          { name: '💰 New Balance', value: `${account.balance} RBX`, inline: true },
          { name: '🆔 Account ID', value: `\`${account.accountId}\``, inline: true }
        )
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });
    }
    else if (subcommand === 'set') {
      const amount = interaction.options.getInteger('amount', true);
      const existingAccount = await vaultService.getAccountByDiscordId(discordUserId);
      const account = await vaultService.setBalance(discordUserId, amount, true);

      const embed = new EmbedBuilder()
        .setColor(0x00A8FF)
        .setTitle('✅ Balance Set')
        .setDescription(
          `Successfully set ${targetUser.tag}'s vault balance` +
          (!existingAccount ? '\n\n⚠️ **Account auto-created!** Tell the user to:\n1. Run `/createaccount` to set their password\n2. Save their Account ID: `' + account.accountId + '`' : '')
        )
        .addFields(
          { name: '💰 New Balance', value: `${account.balance} RBX`, inline: true },
          { name: '🆔 Account ID', value: `\`${account.accountId}\``, inline: true }
        )
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });
    }
    else if (subcommand === 'view') {
      const account = await vaultService.getAccountByDiscordId(discordUserId);

      if (!account) {
        const errorEmbed = new EmbedBuilder()
          .setColor(0xFF0000)
          .setTitle('❌ No Account Found')
          .setDescription(`${targetUser.tag} does not have a vault account yet.`)
          .setTimestamp();

        await interaction.editReply({ embeds: [errorEmbed] });
        return;
      }

      const embed = new EmbedBuilder()
        .setColor(0x00A8FF)
        .setTitle('📊 Vault Information')
        .setDescription(`Account details for ${targetUser.tag}`)
        .addFields(
          { name: '💰 Balance', value: `${account.balance} RBX`, inline: true },
          { name: '🆔 Account ID', value: `\`${account.accountId}\``, inline: true },
          { name: '📅 Created', value: new Date(account.createdAt).toLocaleString(), inline: false }
        )
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });
    }
  } catch (error) {
    const errorEmbed = new EmbedBuilder()
      .setColor(0xFF0000)
      .setTitle('❌ Error')
      .setDescription(error instanceof Error ? error.message : 'Failed to execute command')
      .setTimestamp();

    await interaction.editReply({ embeds: [errorEmbed] });
  }
}
